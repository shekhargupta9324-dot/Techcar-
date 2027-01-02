import joblib
import os
import pandas as pd

class CarRecommendationEngine:
    def __init__(self):
        self.model = None
        self.metadata = None
        self._load_model()

    def _load_model(self):
        model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'car_recommender.pkl')
        meta_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'car_metadata.pkl')
        
        if os.path.exists(model_path) and os.path.exists(meta_path):
            self.model = joblib.load(model_path)
            self.metadata = joblib.load(meta_path)
        else:
            print("Warning: Model or metadata not found. Please run train_model.py first.")

    def recommend(self, purpose: str, budget_range: str, fuel_type: str, seating_capacity: int):
        if not self.model:
            return {"error": "Recommendation model not initialized. Run training script."}
            
        # Map budget range for alignment with model training data
        budget_map = {'Low-Medium': 'Low', 'Medium-High': 'High', 'Mid': 'Medium'}
        normalized_budget = budget_map.get(budget_range, budget_range)

        # Prepare input df for the ML model
        input_data = pd.DataFrame([{
            'purpose': purpose,
            'budget_range': normalized_budget,
            'fuel_type': fuel_type,
            'seating': seating_capacity
        }])

        try:
            # Get probabilities from model for ranking
            probs = self.model.predict_proba(input_data)[0]
            classes = self.model.classes_
            
            # Sort to get top 5 recommendations
            top_indices = probs.argsort()[-5:][::-1]
            top_classes = [classes[i] for i in top_indices]
            top_probs = [probs[i] for i in top_indices]

            results = []
            max_prob = max(top_probs) if len(top_probs) > 0 else 1.0

            for i, car_name in enumerate(top_classes):
                matches_df = self.metadata[self.metadata['car'] == car_name]
                if matches_df.empty:
                    continue
                meta_row = matches_df.iloc[0]

                matches = 0
                if str(meta_row['purpose']) == purpose:
                    matches += 1
                if str(meta_row['budget_range']) == normalized_budget:
                    matches += 1
                if str(meta_row['fuel_type']) == fuel_type:
                    matches += 1
                if int(meta_row['seating']) == int(seating_capacity):
                    matches += 1

                base_score = (matches / 4) * 100
                confidence_bonus = (top_probs[i] / (max_prob + 1e-6)) * 5
                final_score = round(min(100.0, base_score + (confidence_bonus if matches == 4 else confidence_bonus / 2)), 2)

                results.append({
                    "rank": i + 1,
                    "car_name": car_name,
                    "confidence_score": final_score,
                    "brand": str(meta_row['brand']),
                    "model": str(meta_row['model']),
                    "fuel_type": str(meta_row['fuel_type']),
                    "segment": str(meta_row['purpose']),
                    "price_inr": float(meta_row['price']),
                    "rating": float(meta_row['rating']),
                    "reasoning": f"This {meta_row['brand']} {meta_row['model']} fits {meta_row['purpose']} needs in the {meta_row['budget_range']} tier with {meta_row['fuel_type']} power and {meta_row['seating']} seats."
                })
            return {"recommendations": results}
        except Exception:
            return {"error": "Unable to compute recommendations right now."}

engine = CarRecommendationEngine()
