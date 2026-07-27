import { openDB } from "idb";

const DB_NAME = "farmacia-pos-db";
const DB_VERSION = 1;

const getDB = () =>
  openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("ventas_pendientes")) {
        const store = db.createObjectStore("ventas_pendientes", {
          keyPath: "id",
          autoIncrement: true,
        });
        store.createIndex("fecha", "fecha");
      }
      if (!db.objectStoreNames.contains("productos_cache")) {
        db.createObjectStore("productos_cache", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("categorias_cache")) {
        db.createObjectStore("categorias_cache", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("clientes_cache")) {
        db.createObjectStore("clientes_cache", { keyPath: "id" });
      }
    },
  });

export const guardarVentaPendiente = async (venta) => {
  const db = await getDB();
  return db.add("ventas_pendientes", {
    ...venta,
    fecha: new Date().toISOString(),
    sincronizada: false,
  });
};

export const obtenerVentasPendientes = async () => {
  const db = await getDB();
  return db.getAll("ventas_pendientes");
};

export const eliminarVentaPendiente = async (id) => {
  const db = await getDB();
  return db.delete("ventas_pendientes", id);
};

export const sincronizarVentasPendientes = async (api) => {
  const ventas = await obtenerVentasPendientes();
  const resultados = [];
  for (const venta of ventas) {
    try {
      const { id, ...datos } = venta;
      await api.post("/ventas", datos);
      await eliminarVentaPendiente(id);
      resultados.push({ id, exito: true });
    } catch {
      resultados.push({ id, exito: false });
    }
  }
  return resultados;
};

export const cachearProductos = async (productos) => {
  const db = await getDB();
  const tx = db.transaction("productos_cache", "readwrite");
  for (const p of productos) {
    await tx.store.put(p);
  }
  await tx.done;
};

export const obtenerProductosCache = async () => {
  const db = await getDB();
  return db.getAll("productos_cache");
};

export const cachearCategorias = async (categorias) => {
  const db = await getDB();
  const tx = db.transaction("categorias_cache", "readwrite");
  for (const c of categorias) {
    await tx.store.put(c);
  }
  await tx.done;
};

export const obtenerCategoriasCache = async () => {
  const db = await getDB();
  return db.getAll("categorias_cache");
};

export const cachearClientes = async (clientes) => {
  const db = await getDB();
  const tx = db.transaction("clientes_cache", "readwrite");
  for (const c of clientes) {
    await tx.store.put(c);
  }
  await tx.done;
};

export const obtenerClientesCache = async () => {
  const db = await getDB();
  return db.getAll("clientes_cache");
};
