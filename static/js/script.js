const passwordInput = document.getElementById("password");
const checkBtn = document.getElementById("checkBtn");
const strengthDiv = document.getElementById("strength");
const breachDiv = document.getElementById("breach");

// Evaluate password strength
function getStrength(password) {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  switch (strength) {
    case 0:
    case 1:
      return { text: "❌ Weak", className: "danger" };
    case 2:
      return { text: "⚠️ Moderate", className: "warning" };
    case 3:
      return { text: "✅ Strong", className: "safe" };
    case 4:
      return { text: "💪 Very Strong", className: "safe" };
  }
}

// Check breach via backend API
async function checkBreach(password) {
  const res = await fetch("/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });

  const data = await res.json();
  if (data.error) {
    breachDiv.textContent = "⚠️ Error: " + data.error;
    breachDiv.className = "result warning";
  } else if (data.breached) {
    breachDiv.textContent = `⚠️ This password appeared in ${data.count.toLocaleString()} breaches!`;
    breachDiv.className = "result danger";
  } else {
    breachDiv.textContent = "✅ This password has not been found in known breaches.";
    breachDiv.className = "result safe";
  }
}

// Button click
checkBtn.addEventListener("click", () => {
  const password = passwordInput.value.trim();
  if (!password) return;

  const strength = getStrength(password);
  strengthDiv.textContent = strength.text;
  strengthDiv.className = `result ${strength.className}`;

  checkBreach(password);
});

// Real-time strength feedback
passwordInput.addEventListener("input", () => {
  const password = passwordInput.value.trim();
  if (!password) {
    strengthDiv.textContent = "";
    breachDiv.textContent = "";
    return;
  }
  const strength = getStrength(password);
  strengthDiv.textContent = strength.text;
  strengthDiv.className = `result ${strength.className}`;
});
