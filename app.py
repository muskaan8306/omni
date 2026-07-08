from flask import Flask, render_template, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/ai-suggestions", methods=["POST"])
def ai_suggestions():
    data = request.get_json()

    study = data.get("study", 0)
    water = data.get("water", 0)
    steps = data.get("steps", 0)
    meals = data.get("meals", 0)

    suggestions = []

    # AI-style analysis (personalized suggestions)
    if study < 2:
        suggestions.append("Increase your study hours to improve productivity.")
    else:
        suggestions.append("Your study consistency is good.")

    if water < 6:
        suggestions.append("Try to drink more water to stay hydrated.")
    else:
        suggestions.append("You are maintaining good hydration.")

    if steps < 3000:
        suggestions.append("Adding more walking can improve your fitness.")
    else:
        suggestions.append("Your physical activity level is good.")

    if meals < 3:
        suggestions.append("Try to eat regular meals for balanced nutrition.")
    else:
        suggestions.append("Your meal routine looks healthy.")

    score = sum([
        study >= 2,
        water >= 6,
        steps >= 3000,
        meals >= 3
    ])

    if score >= 3:
        summary = "Overall lifestyle is healthy."
    else:
        summary = "Lifestyle needs improvement. Focus on daily habits."

    return jsonify({
        "suggestions": summary + "\n\n" + " ".join(suggestions)
    })

if __name__ == "__main__":
    app.run(debug=True)
