from flask import Flask, render_template, request, jsonify
import hashlib
import requests

app = Flask(__name__)

# -------------------------------
# Function to check password breach
# -------------------------------
def check_password_breach(password: str) -> dict:
    """
    Check if a password has appeared in known data breaches
    using the HaveIBeenPwned API (k-anonymity model).
    """
    sha1_pw = hashlib.sha1(password.encode("utf-8")).hexdigest().upper()
    prefix, suffix = sha1_pw[:5], sha1_pw[5:]
    url = f"https://api.pwnedpasswords.com/range/{prefix}"

    try:
        headers = {"User-Agent": "Password-Checker-App"}
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code != 200:
            return {"error": "API request failed, try again later."}
    except requests.RequestException:
        return {"error": "Unable to reach the API. Check your connection."}

    hashes = (line.split(":") for line in response.text.splitlines())
    for h, count in hashes:
        if h == suffix:
            return {"breached": True, "count": int(count)}

    return {"breached": False, "count": 0}


# -----------------
# Routes
# -----------------
@app.route("/")
def index():
    """Render homepage"""
    return render_template("index.html")


@app.route("/check", methods=["POST"])
def check():
    """
    Endpoint to check password breach.
    Expects JSON: { "password": "your_password" }
    """
    data = request.get_json()
    password = data.get("password", "")

    if not password:
        return jsonify({"error": "No password provided"}), 400

    result = check_password_breach(password)
    return jsonify(result)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
