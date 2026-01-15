# 360° Camera Game

Aplicación Angular con visor 360° y juego de selección de cámaras.

## Instalación

```bash
npm install
```

## Desarrollo

```bash
npm start
```

## Imágenes 360°

### Formato y Requisitos

✅ **Formato**: JPG, PNG, o cualquier formato de imagen estándar  
✅ **Proyección**: Equirectangular (2:1) - **El ancho debe ser exactamente el doble del alto**  
✅ **Resolución recomendada**: 
- Mínimo: 2048 × 1024 px
- Óptimo: 4096 × 2048 px (4K)
- Máximo: 8192 × 4096 px (8K)

### Ejemplos de dimensiones válidas:
- 2048 × 1024 px ✅
- 4096 × 2048 px ✅
- 6000 × 3000 px ✅
- 1920 × 960 px ✅

### ❌ Dimensiones inválidas:
- 1920 × 1080 px ❌ (16:9, no 2:1)
- 4000 × 2000 px ❌ (casi, pero no exacto)

### Ubicación de archivos

Coloca las imágenes en:
- `src/assets/living_1.jpg` (vista inicial)
- `src/assets/living_2.jpg` (segunda perspectiva)
- `src/assets/living_3.jpg` (tercera perspectiva)

**Nota**: Desde `living_1.jpg` podrás navegar a las otras dos perspectivas mediante hotspots en el suelo.

### Dónde conseguir imágenes 360° de prueba

1. **Unsplash 360°** (gratis, alta calidad):
   - https://unsplash.com/s/photos/360-panorama
   - Busca "360 panorama" o "equirectangular"

2. **Poly Haven** (gratis, CC0):
   - https://polyhaven.com/hdris
   - Imágenes HDR 360° profesionales

3. **Flickr** (gratis, varias licencias):
   - https://www.flickr.com/search/?text=equirectangular
   - Busca "equirectangular 360"

4. **Google Street View** (con permiso):
   - Puedes descargar vistas 360° de lugares públicos

5. **Tu propia cámara 360°**:
   - Insta360, GoPro MAX, Ricoh Theta, etc.
   - Exporta en formato equirectangular

### Verificar que tus imágenes sean correctas

1. Abre la imagen en un visor de imágenes
2. Verifica las dimensiones: ancho ÷ alto debe ser ≈ 2.0
3. La imagen debe verse "estirada" horizontalmente
4. Al abrirla en un visor 360° debe verse correctamente

### Validación automática

La aplicación valida automáticamente las imágenes al cargar. Revisa la consola del navegador (F12) para ver si tus imágenes son equirectangulares.
