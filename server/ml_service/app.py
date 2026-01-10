import os
import joblib
import pandas as pd
import numpy as np
# Defer heavy imports to avoid startup hangs
# import xgboost as xgb
# import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")

# Global variables for models
models = {}
encoders = None
scaler = None
models_loaded = False

# Global deferred modules
tf = None
xgb = None

def load_models():
    global models, encoders, scaler, models_loaded, tf, xgb
    try:
        print(f"🔄 Attempting to load models from {MODEL_DIR}...")
        
        # Lazy Import
        import tensorflow as tf_module
        import xgboost as xgb_module
        tf = tf_module
        xgb = xgb_module
        
        # Check if directory exists
        if not os.path.exists(MODEL_DIR):
            os.makedirs(MODEL_DIR)
            print(f"📁 Created models directory at {MODEL_DIR}")
            return False

        # Load Scikit-Learn / Joblib models
        models['lr'] = joblib.load(os.path.join(MODEL_DIR, "model_lr.pkl"))
        models['rf'] = joblib.load(os.path.join(MODEL_DIR, "model_rf.pkl"))
        models['xgb'] = joblib.load(os.path.join(MODEL_DIR, "model_xgb.pkl"))
        
        # Load Keras model
        # Fix for 'AssignVariableOp' as per user code
        models['nn'] = tf.keras.models.load_model(os.path.join(MODEL_DIR, "model_nn.keras"), compile=False)
        
        # Load Processors
        encoders = joblib.load(os.path.join(MODEL_DIR, "processor_encoders.pkl"))
        scaler = joblib.load(os.path.join(MODEL_DIR, "processor_scaler.pkl"))
        
        print(f"✅ All models loaded successfully!")
        models_loaded = True
        return True
    except FileNotFoundError as e:
        print(f"⚠️ Model file not found: {e}")
        print(f"👉 Please upload your .pkl and .keras files to: {MODEL_DIR}")
        models_loaded = False
        return False
    except Exception as e:
        print(f"❌ Error loading models: {e}")
        models_loaded = False
        return False

# Attempt to load on startup - DISABLED so server starts fast
# load_models()

@app.route('/status', methods=['GET'])
def status():
    # Retry loading if not loaded
    if not models_loaded:
        load_models()
        
    return jsonify({
        "status": "online",
        "models_loaded": models_loaded,
        "model_dir": MODEL_DIR,
        "models_present": os.listdir(MODEL_DIR) if os.path.exists(MODEL_DIR) else []
    })

@app.route('/predict', methods=['POST'])
def predict():
    global models, encoders, scaler, models_loaded, tf, xgb
    
    # Reload if not loaded (in case user uploaded them after server start)
    if not models_loaded:
        if not load_models():
             return jsonify({
                "error": "Models not found",
                "message": f"Please upload .pkl and .keras files to {MODEL_DIR}"
            }), 503

    try:
        data = request.json
        # Convert single dict to DataFrame
        df = pd.DataFrame([data])
        
        # --- Preprocessing (Copied from User Code) ---
        # A. Encode Categoricals
        cat_cols = ['aging_bucket', 'customer_type', 'region', 'industry', 'assigned_dca', 'negotiation_outcome', 'case_status']
        for col in cat_cols:
            if col in encoders:
                le = encoders[col]
                # Handle missing cols/vals safely
                if col in df.columns:
                    val = df[col].iloc[0]
                    if val in le.classes_:
                        df[col] = le.transform([val])
                    else:
                        df[col] = 0 # Fallback
                else:
                    df[col] = 0

        # B. Scale Numericals
        if hasattr(scaler, 'feature_names_in_'):
            req_cols = list(scaler.feature_names_in_)
            for c in req_cols:
                if c not in df.columns:
                    df[c] = 0
            df[req_cols] = scaler.transform(df[req_cols])
            
        # --- Inference ---
        # Align for XGBoost
        if hasattr(models['xgb'], 'feature_names_in_'):
            final_cols = list(models['xgb'].feature_names_in_)
            X = df[final_cols].values
        else:
            X = df.values

        # Predictions
        # We handle the "Model Selection" here or return all
        model_type = request.args.get('model', 'ensemble').lower()
        
        results = {}
        
        # Calculate all for internal use or if requested
        p_lr = float(models['lr'].predict_proba(X)[0][1])
        p_rf = float(models['rf'].predict_proba(X)[0][1])
        p_xgb = float(models['xgb'].predict_proba(X)[0][1])
        
        X_tensor = tf.convert_to_tensor(X, dtype=tf.float32)
        p_nn = float(models['nn'](X_tensor, training=False).numpy()[0][0])

        results['lr'] = p_lr
        results['rf'] = p_rf
        results['xgb'] = p_xgb
        results['nn'] = p_nn
        
        final_score = 0.0
        if model_type == 'lr':
            final_score = p_lr
        elif model_type == 'rf':
             final_score = p_rf
        elif model_type == 'xgb':
             final_score = p_xgb
        elif model_type == 'nn':
             final_score = p_nn
        else:
            final_score = (p_lr + p_rf + p_xgb + p_nn) / 4
            
        # --- Logic from User's Streamlit App ---
        ai_score_percent = final_score * 100
        priority_label = "🟢 LOW"
        if ai_score_percent > 70:
            priority_label = "🔥 CRITICAL"
        elif ai_score_percent > 40:
            priority_label = "🟡 MEDIUM"
            
        # Strategy Logic (derived from Streamlit "AI Coach")
        # "Customer Risk: {Risk}/100. Suggest a 10% waiver for immediate settlement."
        risk_score = data.get('risk_score', 50)
        strategy_text = f"Customer Risk: {risk_score}/100. "
        
        if final_score > 0.7:
             strategy_text += "High recovery chance. Maintain strict SLA, no waivers suggested."
        elif final_score > 0.4:
             strategy_text += "Moderate risk. Suggest a 10% waiver for immediate settlement."
        else:
             strategy_text += "Low recovery urgency. Automate follow-up, offer 20% settlement plan."

        return jsonify({
            "score": final_score,
            "score_percent": ai_score_percent,
            "details": results,
            "verdict": priority_label,
            "is_high": final_score > 0.7, # Aligned with Critical
            "used_model": model_type,
            "ai_strategy": strategy_text
        })

    except Exception as e:
        print(f"Prediction Error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print(f"🚀 RecoverX AI Service running on http://localhost:5001")
    print(f"📂 Models Directory: {MODEL_DIR}")
    port = int(os.environ.get("PORT", 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
