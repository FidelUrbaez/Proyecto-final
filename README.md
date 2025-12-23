# Plataforma de Encuestas

Una plataforma web completa para crear y gestionar encuestas con validación de participantes y prevención de votos duplicados.

## 🚀 Características

- **Registro de Participantes**: Formulario completo para registrar participantes con validación de correos únicos
- **Gestión de Cargos/Preguntas**: Crear preguntas de encuesta con múltiples opciones de respuesta
- **Sistema de Votación**: Formulario de votación con acceso controlado por correo electrónico
- **Reportes y Resultados**: Visualización completa de resultados con gráficos y estadísticas
- **Validación de Seguridad**: Prevención de votos duplicados y acceso no autorizado
- **Interfaz Responsiva**: Diseño adaptable para desktop y móviles

## 📁 Estructura del Proyecto

```
Proyecto Final/
├── index.html          # Página principal de administración
├── votar.html          # Página independiente de votación
├── css/
│   └── style.css       # Estilos de la aplicación
└── js/
    └── script.js       # Lógica de la aplicación
```

## 🔧 Instalación y Uso

### 1. Configuración Inicial

1. Descargue todos los archivos del proyecto
2. Mantenga la estructura de carpetas intacta
3. Abra `index.html` en un navegador web moderno

### 2. Registro de Participantes

1. En la pestaña "Participantes", complete el formulario con:
   - Correo electrónico (único y requerido)
   - Nombre y apellido
2. Los participantes se guardan automáticamente
3. Puede eliminar participantes desde la tabla

### 3. Configuración de Cargos/Preguntas

1. En la pestaña "Cargos/Preguntas":
   - Cree nuevos cargos o preguntas
   - Agregue candidatos/opciones personalizadas
   - Las opciones "No sé" y "Ninguno" se incluyen automáticamente

### 4. Envío de Enlaces de Votación

1. En la pestaña "Votación", haga clic en "Enviar Enlaces de Votación"
2. Se generarán enlaces únicos para cada participante
3. Copie y envíe manualmente estos enlaces por correo electrónico

**Formato del enlace**: `http://dominio.com/votar.html?email=correo@ejemplo.com`

### 5. Proceso de Votación

1. Los participantes acceden a través de su enlace personalizado
2. El sistema valida automáticamente:
   - Que el correo esté registrado
   - Que no haya votado anteriormente
3. Completar y enviar el formulario de votación

### 6. Visualización de Resultados

1. En la pestaña "Resultados" vea:
   - Estadísticas de participación
   - Resultados por cargo/pregunta
   - Gráficos de barras con porcentajes

## 🔒 Seguridad y Validaciones

### Validaciones Implementadas

- ✅ **Correos únicos**: No se permiten correos duplicados en el registro
- ✅ **Acceso controlado**: Solo correos registrados pueden votar
- ✅ **Voto único**: Un correo solo puede votar una vez
- ✅ **Enlaces seguros**: Los enlaces incluyen el correo en la URL para validación

### Prevención de Fraudes

- Validación del correo en cada intento de voto
- Verificación de estado de votación previa
- Almacenamiento seguro de votos con timestamp
- Interfaz de administración separada de la votación

## 💾 Almacenamiento de Datos

Los datos se almacenan localmente en el navegador usando `localStorage`:

- **participants**: Lista de participantes registrados
- **positions**: Cargos/preguntas configurados
- **votes**: Votos emitidos con metadata

### Backup y Restauración

Para hacer respaldo de los datos:
```javascript
// En la consola del navegador
exportData(); // Descarga archivo JSON con todos los datos
```

## 🌐 Deployment

### Para uso local:
1. Abra `index.html` directamente en el navegador

### Para servidor web:
1. Suba todos los archivos manteniendo la estructura
2. Configure el servidor para servir archivos estáticos
3. Acceda a `index.html` para administración
4. Los enlaces de votación apuntarán a `votar.html`

## 📧 Configuración de Correos

La plataforma genera enlaces de votación que deben ser enviados manualmente. Para automatizar el envío:

1. **Opción Manual**: Copie los enlaces generados y envíelos usando su cliente de correo
2. **Integración Futura**: Puede integrar con servicios como:
   - SendGrid
   - Mailgun  
   - Amazon SES

## 📱 Compatibilidad

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ✅ Dispositivos móviles

## 🛠️ Personalización

### Modificar Campos de Participante

Edite `index.html` y agregue/modifique los campos en el formulario de participantes:

```html
<div class="form-group">
    <label for="nuevoCampo">Nuevo Campo:</label>
    <input type="text" id="nuevoCampo" name="nuevoCampo">
</div>
```

### Cambiar Estilos

Modifique `css/style.css` para personalizar:
- Colores (variables CSS en `:root`)
- Tipografía
- Espaciado
- Animaciones

### Añadir Funcionalidades

Edite `js/script.js` para:
- Agregar nuevas validaciones
- Modificar el flujo de votación
- Integrar APIs externas

## 🆘 Solución de Problemas

### Los datos no se guardan
- Verifique que el navegador permita `localStorage`
- Asegúrese de no estar en modo incógnito

### Enlaces de votación no funcionan
- Verifique que el formato del URL sea correcto
- Confirme que el correo esté registrado exactamente como en la URL

### Error "Ya has votado"
- El sistema detectó un voto previo para ese correo
- Para pruebas, use la función `clearAllData()` en la consola

## 📋 Próximas Mejoras

- [ ] Envío automático de correos
- [ ] Autenticación de administrador
- [ ] Exportación de resultados a PDF/Excel
- [ ] Encuestas con fechas de inicio/fin
- [ ] Dashboard avanzado con más gráficos
- [ ] Notificaciones en tiempo real

## 📄 Licencia

Este proyecto es de código abierto. Puede modificarlo y distribuirlo libremente.

## 👥 Soporte

Para soporte técnico o preguntas sobre la implementación, contacte al desarrollador.

---

**¡Plataforma de Encuestas - Votación Segura y Transparente!** 🗳️