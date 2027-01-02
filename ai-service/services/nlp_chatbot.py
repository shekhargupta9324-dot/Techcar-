from typing import Dict, List
import spacy


class NLPChatbot:
    def __init__(self):
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except OSError:
            self.nlp = None
            print("spaCy model 'en_core_web_sm' is not installed; falling back to keyword matching.")

        self.intents = {
            "renew_insurance": ["insurance", "renew insurance", "policy expiry", "claim"],
            "renew_rc": ["rc", "registration", "renew rc", "rto"],
            "renew_puc": ["puc", "pollution", "emission", "renew puc"],
            "pay_challan": ["challan", "fine", "ticket", "police"],
            "find_service": ["service center", "mechanic", "repair", "breakdown"],
            "recommend_car": ["buy", "recommend", "new car", "budget"],
        }

        self.responses = {
            "renew_insurance": "Open Document Vault, select your expiring insurance record, and schedule a renewal reminder with your latest policy details.",
            "renew_rc": "RC renewal requires an RTO visit. Use Service Locator to find the nearest RTO and carry your original RC and active insurance.",
            "renew_puc": "PUC certificates can be renewed at authorized emission centers. Use Service Locator to search by pincode.",
            "pay_challan": "You can settle pending challans on the Parivahan portal and log the receipt in your Expense Ledger.",
            "find_service": "Head to Service Locator and search for 'Service Center' near your pincode or area.",
            "recommend_car": "Try Car Matcher in the sidebar—set your purpose, budget tier, fuel type, and seating capacity.",
            "default": "I'm your Techcar assistant. Ask about document renewals, nearby RTOs or service centers, or car matching.",
        }

    def process_message(self, message: str, history: List[Dict] = None) -> str:
        lowered = (message or "").lower()
        if self.nlp is not None:
            doc = self.nlp(lowered)
            tokens = [token.lemma_ for token in doc if not token.is_stop and not token.is_punct]
            processed_text = " ".join(tokens)
        else:
            processed_text = lowered

        detected_intent = "default"
        max_overlap = 0
        for intent, keywords in self.intents.items():
            overlap = sum(1 for kw in keywords if kw in processed_text or kw in lowered)
            if overlap > max_overlap:
                max_overlap = overlap
                detected_intent = intent

        return self.responses[detected_intent]


chatbot_service = NLPChatbot()
