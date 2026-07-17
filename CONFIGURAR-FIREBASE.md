# Configuración Firebase — canjes con QR

## 1. Activa Firebase Authentication

En Firebase Console:

1. Abre **Authentication**.
2. Pulsa **Comenzar**.
3. En **Método de acceso**, activa **Correo electrónico/contraseña**.
4. En **Usuarios**, crea la cuenta que utilizará el personal del salón para entrar a `page/admin.html`.

## 2. Autoriza esa cuenta como administradora

Copia el **UID** del usuario creado en Authentication.

En Firestore crea esta colección y documento:

```text
admins
  └── UID_DEL_USUARIO
      ├── email: "correo@alterego.com.pe"
      └── active: true
```

El ID del documento debe ser exactamente el UID del usuario de Authentication.

## 3. Publica las reglas

Copia el contenido de `firestore.rules` en:

**Firestore Database → Reglas → Publicar**

Estas reglas permiten que solamente un usuario cuyo UID exista en `admins` pueda validar canjes y administrar promociones.

## 4. No debes crear manualmente colecciones de canjes

La aplicación las crea automáticamente al primer canje:

```text
canjes/{idCanje}
usuarios/{idUsuario}/canjes/{idCanje}
usuarios/{idUsuario}/historial/{idMovimiento}
```

Cada canje contiene token UUID, código de respaldo, estado, fecha de vencimiento, cliente, beneficio y datos de validación.

## 5. Uso diario

1. El cliente entra a su perfil y pulsa **Canjear**.
2. Se descuentan los puntos y se genera un QR con vigencia de 30 días.
3. El cliente abre **Mis beneficios canjeados → Ver QR**.
4. El personal entra a `page/admin.html` con su correo y contraseña.
5. Pulsa **Escanear QR**, revisa los datos y elige la sede.
6. Pulsa **Validar y marcar como utilizado**.
7. El QR cambia a `used` y no puede utilizarse nuevamente.

## Importante

El proyecto conserva el ingreso actual de clientes mediante documento para no romper tu sistema. Ese modelo permite que quien conozca un documento consulte el perfil. Para un entorno de producción con seguridad máxima, conviene migrar también a los clientes a Firebase Authentication con teléfono, correo u OTP.
