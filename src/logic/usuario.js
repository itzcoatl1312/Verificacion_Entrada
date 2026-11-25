const rolesValidos = ["administrador", "validador", "visitante"];

export function perfilActivo(perfil) {
  return perfil?.estado === true && rolesValidos.includes(perfil.rol);
}