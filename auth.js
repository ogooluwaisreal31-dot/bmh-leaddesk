const authForm = document.getElementById("auth-form");
const message = document.getElementById("auth-message");
const nameField = document.getElementById("name-field");
const submitButton = document.getElementById("auth-submit");
const signinTab = document.getElementById("signin-tab");
const signupTab = document.getElementById("signup-tab");
let authMode = "signin";

function setMode(mode) {
  authMode = mode;
  const signup = mode === "signup";
  signinTab.classList.toggle("active", !signup);
  signupTab.classList.toggle("active", signup);
  nameField.classList.toggle("hidden", !signup);
  document.getElementById("full-name").required = signup;
  submitButton.textContent = signup ? "Create account" : "Sign in";
  message.textContent = "";
}
signinTab.addEventListener("click", () => setMode("signin"));
signupTab.addEventListener("click", () => setMode("signup"));

(async () => {
  try {
    const client = requireSupabaseConfig();
    const { data: { session } } = await client.auth.getSession();
    if (session) location.href = "dashboard.html";
  } catch (error) {
    message.textContent = error.message;
  }
})();

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitButton.disabled = true;
  message.textContent = "Please wait…";
  try {
    const client = requireSupabaseConfig();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    if (authMode === "signup") {
      const fullName = document.getElementById("full-name").value.trim();
      const { data, error } = await client.auth.signUp({
        email, password, options: { data: { full_name: fullName } }
      });
      if (error) throw error;
      message.textContent = data.session
        ? "Account created. Opening your workspace…"
        : "Account created. Check your email to confirm, then sign in.";
      if (data.session) location.href = "dashboard.html";
    } else {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      location.href = "dashboard.html";
    }
  } catch (error) {
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});
