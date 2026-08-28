# SENA Elecciones (Versión HTML5, CSS3 Puro y JavaScript Vanilla)

Este directorio contiene la reconstrucción integral de la plataforma **SENA Elecciones** en **HTML5 semántico, CSS3 con diseño Glassmorphism y JavaScript modular (sin TypeScript ni dependencias complejas de compilación)**.

---

## 📁 Estructura de Archivos

```
pro2html/
├── index.html              # Punto de entrada SPA de la aplicación
├── css/
│   └── styles.css          # Sistema de diseño Glassmorphism completo y responsivo
├── js/
│   ├── config.js           # Variables de configuración, claves Supabase y utilidades criptográficas
│   ├── data.js             # Datos iniciales (candidatos, usuarios, votos) y gestor de almacenamiento
│   ├── supabaseClient.js   # Integración completa con Supabase Database y Storage
│   ├── pdfGenerator.js     # Generación en cliente de Comprobantes Oficiales y Actas en PDF (jsPDF)
│   └── app.js              # Controlador principal SPA, enrutador de vistas y eventos
├── server.js               # Servidor Node.js Express opcional
└── README.md
```

---

## 🚀 Cómo Ejecutar el Proyecto

### Opción 1: Abrir Directamente en el Navegador
Puedes hacer doble clic en `index.html` o abrirlo con la extensión **Live Server** de VS Code.

### Opción 2: Servidor Node.js Express
Desde la terminal:
```bash
node pro2html/server.js
```
Luego abre [http://localhost:8080](http://localhost:8080) en tu navegador.

---

## 🎯 Credenciales de Demostración

| Rol | Documento | Nombre | Estado |
| :--- | :--- | :--- | :--- |
| **Aprendiz Votante** | `CC 1020304050` | Carlos Alberto Pérez | Pendiente por votar |
| **Aprendiz (Ya Votó)** | `CC 1098765432` | Ana María García | Ya ejerció su voto (Bloqueado) |
| **Gestor Electoral** | `CC 80123456` | Juan Carlos Gestor | Acceso a Monitoreo en Vivo |
| **Administrador** | `CC 11223344` | Administrador SENA | Padrón, Candidatos y Reloj |
