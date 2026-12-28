// ============================================================
// Angaara QR Menu — configuration
// ------------------------------------------------------------
// DEFAULT (khali chhodo): app same-device demo mode mein chalegi.
//   Customer aur Manager mode ek hi device/browser ke alag tabs
//   mein live sync honge (localStorage + BroadcastChannel).
//   Alag-alag mobile par order NAHI dikhega.
//
// CROSS-DEVICE (customer ka mobile -> manager ka mobile):
//   Neeche apne Supabase project ki values bhar do.
//   Setup ke exact steps + SQL README.md mein diye hain.
//   Anon key public hoti hai (browser mein jaati hai) — isiliye
//   README wali RLS policies zaroor lagana, aur ye samajhna ki
//   ye demo-grade security hai, production-grade nahi.
// ============================================================
window.ANGAARA_CONFIG = {
  supabaseUrl: "https://wssltcvtwshrbezusxyh.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indzc2x0Y3Z0d3NocmJlenVzeHloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0NjQ4ODMsImV4cCI6MjExNDA0MDg4M30.-f0ieOYs1s14evy1ldLYDtWDxOEZhHG3ocpmP4mUrIQ",
  // Supabase table ka naam (README ki SQL isi naam se table banati hai)
  supabaseTable: "app_state",
  // Cross-device polling interval (milliseconds)
  pollMs: 3000
};
