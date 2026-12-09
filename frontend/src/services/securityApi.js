
const API_URL = "http://localhost:8080/api/visitors";

export const registerVisitor = async (visitor) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(visitor)
  });

  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(errorMessage || "Registration failed");
  }

  return await response.json();
};
