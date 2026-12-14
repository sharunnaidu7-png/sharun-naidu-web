const sampleForm = document.querySelector("#sample-appointment-form");
const formFeedback = document.querySelector("#form-feedback");

if (sampleForm && formFeedback) {
  sampleForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sampleForm.reset();
    formFeedback.textContent =
      "Thank you for trying the demo. No appointment was booked and nothing was sent or saved. In a real project, this form would connect to the clinic’s booking system.";
    formFeedback.hidden = false;
  });
}
