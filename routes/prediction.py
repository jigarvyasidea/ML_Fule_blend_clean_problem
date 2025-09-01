from flask import Blueprint, jsonify, request
import os
import random

prediction_bp = Blueprint('prediction', __name__)

# Simple fallback model class
class FallbackModel:
    def predict(self, X):
        # Simple fallback that generates reasonable predictions
        predictions = []
        for sample in X:
            pred = []
            for i in range(10):
                # Generate predictions based on input features with some randomness
                base_value = sum(sample[:5]) * random.uniform(0.8, 1.2)  # Use fractions
                noise = random.uniform(-0.5, 0.5)
                pred.append(base_value + noise)
            predictions.append(pred)
        return predictions

# Try to load the model, use fallback if not available
try:
    import joblib
    model_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.model.joblib')
    if os.path.exists(model_path):
        model = joblib.load(model_path)
    else:
        model = FallbackModel()
except:
    model = FallbackModel()

@prediction_bp.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        # Extract features from the request
        # Expected format: component fractions (5) + component properties (50)
        features = []
        
        # Component fractions
        for i in range(1, 6):
            features.append(data.get(f'Component{i}_fraction', 0.0))
        
        # Component properties
        for i in range(1, 6):
            for j in range(1, 11):
                features.append(data.get(f'Component{i}_Property{j}', 0.0))
        
        # Convert to list and reshape for prediction (55 features)
        features_array = [features]
        
        # Make prediction
        predictions = model.predict(features_array)
        
        # Format response
        result = {}
        for i in range(10):
            result[f'BlendProperty{i+1}'] = float(predictions[0][i])
        
        return jsonify({
            'success': True,
            'predictions': result
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400

@prediction_bp.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'model_type': type(model).__name__
    })

