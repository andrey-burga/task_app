# test_report.py
from app.services.calculations.report_builder import build_full_report_from_raw_json

raw_json = {
    "id": 105,
    "patient_id": 2,
    "patient": {
        "username": "Andrey",
        "email": "Andrey1@test.com",
        "profile": {
            "age": 28,
            "sex": "M",
            "activity_level": "moderate",
            "goal": "recomposition",
            "calories_goal": 2700,
        }
    },
    "measurements": {
        "weight": 72.5, "height": 170, "heart_rate": 72,
        "systolic_pressure": 120, "diastolic_pressure": 80
    },
    "skinfolds": {
        "triceps": 10.5, "biceps": 4.5, "subscapular": 12,
        "suprailiac": 13.5, "abdominal": 18, "thigh": 15,
        "calf": 9.5, "chest": 9, "iliac_crest": 14, "axilla": 8
    },
    "perimeters": {
        "waist": 80, "neck": 37, "arm_flexed": 33, "calf": 36,
        "shoulder": 110, "chest": 95, "abdomen": 84, "hip": 94,
        "arm_relaxed": 30, "forearm": 26.5, "thigh": 54
    },
    "breadths": {
        "humerus": 6.5, "femur": 9.2, "biacromial": 38,
        "wrist": 5.2, "biiliocristal": 27.5, "ankle": 6.8
    }
}

report = build_full_report_from_raw_json(raw_json)
import json
print(json.dumps(report, indent=2, ensure_ascii=False))