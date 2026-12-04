const BASE_URL = "/api/productos";

export const productoService = {
  listar: async () => {
    const res = await fetch(BASE_URL);
    if (!res.ok) throw new Error("Error al listar");
    return res.json();
  },

  obtenerPorId: async (id) => {
    const res = await fetch(`${BASE_URL}/${id}`);
    if (!res.ok) throw new Error("Producto no encontrado");
    return res.json();
  },

  crear: async (data) => {
    const res = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Error al crear");
    return res.json();
  },

  actualizar: async (id, data) => {
    const res = await fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Error al actualizar");
    return res.json();
  },

  eliminar: async (id) => {
    const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Error al eliminar");
  },
};