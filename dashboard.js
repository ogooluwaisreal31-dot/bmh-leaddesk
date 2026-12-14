const client = (() => {
  try { return requireSupabaseConfig(); }
  catch (error) { document.getElementById("dashboard-message").textContent = error.message; return null; }
})();
const leadsBody = document.getElementById("leads-body");
const dialog = document.getElementById("lead-dialog");
let currentUser = null;
let leadsCache = [];

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
}
function renderLeads(items) {
  if (!items.length) {
    leadsBody.innerHTML = '<tr><td colspan="5" class="empty-state">No leads yet. Select “Add lead” to create your first record.</td></tr>';
    return;
  }
  leadsBody.innerHTML = items.map(lead => `
    <tr>
      <td><div class="lead-name">${escapeHtml(lead.name)}</div><div class="lead-email">${escapeHtml(lead.email || "No email added")}</div></td>
      <td>${escapeHtml(lead.company || "—")}</td>
      <td>${escapeHtml(lead.source || "—")}</td>
      <td><span class="status-pill">${escapeHtml(lead.status)}</span></td>
      <td>${new Date(lead.created_at).toLocaleDateString()}</td>
    </tr>`).join("");
}
function updateStats(items, followups = []) {
  document.getElementById("total-count").textContent = items.length;
  document.getElementById("new-count").textContent = items.filter(x => x.status === "New").length;
  document.getElementById("qualified-count").textContent = items.filter(x => x.status === "Qualified").length;
  const now = Date.now();
  document.getElementById("due-count").textContent = followups.filter(x => x.status === "Pending" && new Date(x.due_at).getTime() <= now).length;
}
async function loadDashboard() {
  if (!client) return;
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError || !user) { location.href = "login.html"; return; }
  currentUser = user;
  const displayName = user.user_metadata?.full_name || user.email || "Your workspace";
  document.getElementById("user-name").textContent = displayName;
  document.getElementById("user-avatar").textContent = displayName.charAt(0).toUpperCase();

  const [{ data: leads, error: leadError }, { data: followups, error: followError }] = await Promise.all([
    client.from("leads").select("*").order("created_at", { ascending: false }),
    client.from("follow_ups").select("due_at,status")
  ]);
  if (leadError) throw leadError;
  if (followError) throw followError;
  leadsCache = leads || [];
  renderLeads(leadsCache);
  updateStats(leadsCache, followups || []);
}
document.getElementById("add-lead-button").addEventListener("click", () => dialog.showModal());
document.getElementById("close-dialog").addEventListener("click", () => dialog.close());
document.getElementById("search-input").addEventListener("input", event => {
  const query = event.target.value.toLowerCase().trim();
  renderLeads(leadsCache.filter(lead =>
    [lead.name, lead.email, lead.company, lead.source, lead.status]
      .some(value => (value || "").toLowerCase().includes(query))
  ));
});
document.getElementById("lead-form").addEventListener("submit", async event => {
  event.preventDefault();
  const button = document.getElementById("save-lead-button");
  const message = document.getElementById("lead-message");
  button.disabled = true;
  message.textContent = "Saving…";
  try {
    if (!client || !currentUser) throw new Error("Your session is not ready. Sign in again.");
    const record = {
      user_id: currentUser.id,
      name: document.getElementById("lead-name").value.trim(),
      email: document.getElementById("lead-email").value.trim() || null,
      phone: document.getElementById("lead-phone").value.trim() || null,
      company: document.getElementById("lead-company").value.trim() || null,
      source: document.getElementById("lead-source").value.trim() || null,
      notes: document.getElementById("lead-notes").value.trim() || null
    };
    const { error } = await client.from("leads").insert(record);
    if (error) throw error;
    document.getElementById("lead-form").reset();
    dialog.close();
    document.getElementById("dashboard-message").textContent = "Lead saved successfully.";
    await loadDashboard();
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
document.getElementById("signout-button").addEventListener("click", async () => {
  if (!client) return;
  await client.auth.signOut();
  location.href = "login.html";
});
if (client) loadDashboard().catch(error => {
  document.getElementById("dashboard-message").textContent = error.message;
});
