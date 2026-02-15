document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("claimForm");

  // ============================
  // CLAIM SUBMISSION PAGE
  // ============================
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const claimData = {
        policyStatus: document.getElementById("policyStatus").value,
        incidentType: document.getElementById("incidentType").value,
        provider: document.getElementById("provider").value,
        incidentDate: document.getElementById("incidentDate").value,
        location: document.getElementById("location").value
      };

      const photoFile = document.getElementById("damagePhoto").files[0];
      if (!photoFile) {
        alert("Please upload a damage photo.");
        return;
      }

      try {
        const result = await evaluateClaim(claimData, photoFile);
        localStorage.setItem("claimResult", JSON.stringify(result));
        window.location.href = "result.html";
      } catch (err) {
        console.error(err);
        alert("AI evaluation failed. Try again.");
      }

    });
  }

  // ============================
  // RESULT PAGE
  // ============================
  const resultCard = document.getElementById("resultCard");
  if (resultCard) {
    const result = JSON.parse(localStorage.getItem("claimResult"));
    if (!result) {
      document.getElementById("statusText").innerText = "No result found.";
      return;
    }

    document.getElementById("statusText").innerText = result.status;
    document.getElementById("reasonText").innerText = result.reason;

    const nextStepsList = document.getElementById("nextSteps");
    nextStepsList.innerHTML = "";
    if (result.nextSteps && result.nextSteps.length > 0) {
      result.nextSteps.forEach(step => {
        const li = document.createElement("li");
        li.innerText = step;
        nextStepsList.appendChild(li);
      });
    }
  }
});

// -------------------------------
// CALL VERCEL FUNCTION
// -------------------------------
async function evaluateClaim(claimData, file) {
  const base64Image = await toBase64(file);

  const res = await fetch("/api/evaluate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ claimData, imageBase64: base64Image })
  });

  if (!res.ok) throw new Error("Server error");
  return await res.json();
}

// -------------------------------
// CONVERT IMAGE TO BASE64
// -------------------------------
function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
  });
}