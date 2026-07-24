const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

async function supabaseRequest(path, body) {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase frontend environment variables are missing");
  }
  const response = await fetch(`${supabaseUrl}/auth/v1/${path}`, {
    method: "POST",
    headers: {
      apikey: supabaseAnonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.msg || data.error_description || data.message || data.error || "Authentication failed";
    throw new Error(message);
  }
  return data;
}

export function signUp({ email, password, firstName, lastName, phone }) {
  return supabaseRequest("signup", {
    email,
    password,
    data: {
      first_name: firstName,
      last_name: lastName,
      full_name: `${firstName} ${lastName}`.trim(),
      phone: phone || null,
    },
  });
}

export function signIn({ email, password }) {
  return supabaseRequest("token?grant_type=password", {
    email: email.trim().toLowerCase(),
    password,
  });
}

export function sendPasswordReset(email) {
  return supabaseRequest("recover", {
    email,
    redirect_to: `${window.location.origin}${window.location.pathname}`,
  });
}

export async function updatePassword(accessToken, password) {
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    method: "PUT",
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ password }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.msg || data.message || "Could not update password");
  return data;
}
