# Wolfy FM — PokéPlugin

Plugin de Pokémon para **[Wolfy FM](https://github.com/Ludik-Studios/wolfy-fm)** que añade widgets interactivos de **Equipo Pokémon** y **Medallas de Gimnasio**, junto con skins y estilos de ventana inspirados en las distintas generaciones de la saga para tus directos en OBS y Streamlabs.

---

## Contenido del plugin

* **Widget de Equipo Pokémon (`team.html`):** Muestra y gestiona en tiempo real tu equipo de hasta 6 Pokémon con sprites, nombres y personalización directa desde el dock del editor de perfiles.
* **Widget de Medallas de Gimnasio (`badges.html`):** Seguimiento visual de medallas con sprites locales desde **Kanto hasta Paldea** (incluyendo las tres rutas de Paldea), con escalado uniforme y cambio de estado en vivo.
* **Skins y estilos de ventana retro:** Paletas de color y marcos de ventana temáticos disponibles automáticamente en la pestaña **General y Skins** de Wolfy FM.

---

## Instalación

### Opción 1: Desde el Panel de Control (recomendada)
1. Descarga el archivo `.zip` desde la sección **Releases** de este repositorio.
2. Abre el **Panel de Control** de Wolfy FM y entra a la pestaña **Plugins**.
3. Arrastra el `.zip` a la zona de instalación (o haz clic para seleccionarlo).
4. Los nuevos widgets, skins y estilos quedarán activos al instante.

### Opción 2: Instalación manual
1. Copia la carpeta del plugin dentro de `App\plugins\pokemon\` en tu instalación de Wolfy FM (verificando que `plugin.json` quede dentro de `App\plugins\pokemon\plugin.json`).
2. Pulsa **Recargar plugins** en la pestaña **Plugins** del Panel de Control.

---

## Uso en Perfiles

1. Abre tu perfil en modo edición desde Wolfy FM.
2. Haz clic derecho en una zona vacía del lienzo y añade **Equipo Pokémon** o **Medallas de Gimnasio**.
3. Gestiona tu equipo, región y medallas desde el panel lateral del editor; todos los cambios se sincronizan al instante con tu fuente de navegador en OBS / Streamlabs.

---

## Créditos y aviso legal

Este es un proyecto **fan-made** sin fines de lucro creado para la comunidad de streaming.

* Datos y sprites de Pokémon obtenidos mediante [PokéAPI](https://pokeapi.co/).
* Sprites locales de medallas basados en los recursos de [WikiDex](https://www.wikidex.net/).
* **Pokémon** y todos los nombres, personajes y diseños relacionados son marcas registradas y propiedad de **Nintendo**, **Creatures Inc.** y **GAME FREAK Inc.** Este proyecto no está afiliado, patrocinado ni respaldado por ninguna de dichas entidades.

---

## Licencia

El código fuente original de este plugin (`.html`, `.css`, `.js` y `plugin.json`) se distribuye bajo la licencia **MIT** (consulta [LICENSE](LICENSE)). Esta licencia no cubre activos gráficos, marcas ni propiedad intelectual de terceros.