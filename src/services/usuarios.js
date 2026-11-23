import { addDoc, collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "../firebase";

function obtenerUsuariosRef() {
  if (!db) throw new Error("Firebase no está configurado.");
  return collection(db, "usuarios");
}

export async function registrarUsuario(usuario) {
  if (!usuario.nombre?.trim()) throw new Error("El nombre es obligatorio.");
  const documento = await addDoc(obtenerUsuariosRef(), {
    nombre: usuario.nombre.trim(),
    correo: usuario.correo?.trim() || "",
    identificacion: usuario.identificacion?.trim() || "",
    rol: usuario.rol || "visitante",
    estado: usuario.estado !== false,
  });
  return documento.id;
}

export async function cargarUsuarios() {
  const snapshot = await getDocs(obtenerUsuariosRef());
  return snapshot.docs.map((documento) => ({ id: documento.id, ...documento.data() }));
}

export async function actualizarEstadoUsuario(id, estado) {
  if (!db) throw new Error("Firebase no está configurado.");
  await updateDoc(doc(db, "usuarios", id), { estado });
}
