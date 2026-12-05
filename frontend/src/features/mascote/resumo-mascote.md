# Mascote 3D: resumo para continuar em outro chat (05/12/2026)

## Como quero receber o código
Arquivos completos, organizados, prontos para substituir. Um por vez, avisando qual falta. Sem quebrar os outros bonecos. Escalável para bonecos novos, com IA.

## Stack
React + TypeScript (Vite/Electron), @react-three/fiber, drei, Three.js; backend Flask.

## O que foi feito
- O Sanguinius.glb original não tinha ossos nem animação. Foi criado um rig automático por script: ossos quadril, tronco, cabeca, asa_E, asa_D, braco_E, braco_D, antebraco_E, antebraco_D, perna_E, perna_D.
- Malha única: braços com giro limitado; olhos e boca não mexem (precisaria de shape keys no Blender).
- O Sanguinius_rig.glb deve estar renomeado para Sanguinius.glb.
- Material clareado, tamanho próximo ao do Goku (escalaWidget 1.45, baseY -1.02), aura e transformação novas.
- Motor de animação por código, reutilizável (pasta personagens/glb); 12 animações do Sanguinius em rig.ts (substituem as gravadas no GLB).
- RigBase: removida a animação duplicada; tudo em useMascotController (movimentos dos antigos ficam mais fortes).
- Olhar: cima/baixo corrigido; a cabeça acompanha o mouse, o corpo não gira.
- useMascoteIa: sorteia humor entre os favoritos e envia estiloIa e humoresPreferidos no contexto.

## Estrutura (frontend/src/features/mascote)
```
components/
  MascoteCena3D.tsx        (alterado)
  MascoteWidget.tsx
  MascoteSeletorModal.tsx
  mascote.css, mascote3d.css
  rig/
    RigBase.tsx            (alterado)
    useMascotController.ts (alterado)
    MascoteRosto.tsx, geometries.ts, materials.ts, types.ts
hooks/ia/useMascoteIa.ts   (alterado)
services/mascoteApi.ts     (falta revisar)
personagens/
  registroPersonagens.ts   (alterado: escalaWidget)
  useFormasPersonagem.ts
  glb/                     (novo)
    tiposRig.ts, useAnimacaoRig.ts, ModeloRiggado.tsx, criarComponenteGlb.tsx
  sanguinius/
    Sanguinius.glb         (versão com ossos)
    Sanguinius3D.tsx, SanguiniusModeloGlb.tsx, SanguiniusProcedural.tsx
    SanguiniusGlbBoundary.tsx, rig.ts, config.ts, efeitos.tsx, geometries.ts
    sanguinius-3d/         (pasta antiga, conferir se é usada)
  goku/ e demais bonecos
```
Podem ser apagados: sanguinius/animacoes.ts e sanguinius/materiais.ts.

## Boneco novo em GLB
1. .glb com ossos; criar rig.ts (ConfigRig, pose idle obrigatória).
2. No registro: componente3D: criarComponenteGlb(url, CONFIG), com perfil de IA e efeitos.
3. Provavelmente incluir o id em types/mascote.ts.

## Estado dos testes
Confirmado por mim (usuário): o Sanguinius passou a se mexer e o visual melhorou numa versão anterior ao motor novo.
Ainda sem confirmação: motor novo, correção do olhar, useMascoteIa. Só houve checagem de sintaxe em parte dos arquivos, sem checagem de tipos.

## Pendências
1. Enviar services/mascoteApi.ts
2. Rota Flask /api/mascote/ia (havia erro 400, com consultarMascoteIa devolvendo null sem mostrar o erro em MascotePainelTeste.tsx)
3. types/mascote.ts
4. Testar olhar, pescoço, animações e os bonecos antigos
5. Frases automáticas do balão não trocam a animação
