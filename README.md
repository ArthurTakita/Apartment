# Apartment 3D — Simulador Interativo de Decoração

Simulador 3D interativo construído com **Three.js** e **Vite** para planejar, mobiliar e testar decorações nos 3 cômodos do apartamento em escala real:

- **Escritório** (`2,41 × 3,10 × 2,55 m`) — setup multi-monitor, gaveteiro + PC, cadeira ergonômica, estante industrial + impressora 3D e ar-condicionado portátil com duto de exaustão.
- **Sala de Estar** (`6,28 × 2,39 × 2,55 m`) — porta dupla de correr de vidro + cortina, mesa de jantar, sofá-cama, puff, prateleiras escalonadas, galeria de 8 quadros A3 e hall de entrada.
- **Quarto** (`2,67 × 3,10 × 2,55 m`) — porta espelhada, janela na lateral de `3,08 m`, cama box, estante suspensa industrial, 3 quadros A3, guarda-roupa espelhado e 3 versões de layout prontas para comparação.

## Recursos

- **Multi-cômodos:** alternância instantânea no topo entre `Escritório`, `Sala de Estar` e `Quarto` com câmeras dedicadas e recorte automático de paredes.
- **Catálogo paramétrico sem distorção:** adicione e redimensione em `cm` móveis e decorações (painel ripado, prateleiras com LED superior/inferior, aparador suspenso, tela de projetor, espelho redondo e orgânico com LED atrás, cabeceira estofada e com apoio, criado-mudo, cama, guarda-roupa, cortina teto-chão, spots de parede, pendente de teto, luminárias e mais).
- **Acabamentos e iluminação:** 11 cores/madeiras por item, pintura geral ou parede de destaque individual, troca de piso e modos **Dia / Entardecer / Noite + LED**.
- **Fluxo seguro de testes:** `Desfazer / Refazer` (`Ctrl+Z` / `Ctrl+Y`), visualização **`Antes / Depois`**, **`Ocultar / Mostrar`** móveis existentes, **auto-save** de rascunho, **Versões nomeadas** independentes por cômodo (com backup JSON) e exportação **`.glb`**.

## Como rodar localmente

```bash
npm install
npm run dev
```

Depois abra **http://localhost:5173/** no navegador.

### Build de produção

```bash
npm run build
npm run preview
```
