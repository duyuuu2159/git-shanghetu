// Two ways to paint the same scroll.
// day:   ink and light colour on old silk.
// night: gold on indigo paper, the way sutras were copied, with the lamps lit.
const base = (c) => `
${c.robes.map((v, i) => `.r${i}{color:${v}}`).join('')}
.k{fill:${c.ink}}
.ig,.ig2,.pr,.bd,.sn,.fy2,.i0,.i1,.i2,.i3,.ir,.ip,.bl,.rt,.tl,.sh,.cp,.wv,.dt,.lf,.g1{fill:none;stroke-linecap:round;stroke-linejoin:round}

.night{display:${c.night}}.moon{fill:#fbeecb}.star,.fw,.fw2,.fwd{fill:none;stroke-linecap:round;stroke:#f3dca4;stroke-width:1.3}.star{opacity:.7}.fw{stroke:#ffd27a}.fw2{stroke:#ff9d6b}.fwd{stroke:#fff3d0;stroke-width:3}
.sm{fill:none;stroke-linecap:round;stroke:${c.smoke};stroke-width:4}.hs{fill:${c.hullShade}}.nb{fill:${c.near}}
.i0{stroke:${c.ink};stroke-width:.4;opacity:.6}
.ip{stroke:${c.pole};stroke-width:2}
.bl{stroke:${c.bloom};stroke-width:3}
.i1{stroke:${c.ink};stroke-width:.6;opacity:.82}
.i2{stroke:${c.ink};stroke-width:.95}
.i3{stroke:${c.ink};stroke-width:1.9}
.ir{stroke:${c.rail};stroke-width:1.1}
.g1{stroke:${c.far};stroke-width:.9}.g2,.g3{fill:none;stroke-linecap:round;stroke:${c.far};stroke-width:.7;opacity:.6}.g3{opacity:.26}.ti{fill:${c.title}}.ts2{fill:#f4e6c4}
.rt{stroke:${c.tile};stroke-width:.75}
.tl{stroke:${c.thatchLine};stroke-width:.7}
.cp{stroke:${c.ink};stroke-width:2.1}
.sh{stroke:${c.shelf};stroke-width:.7}
.wv{stroke:${c.wave};stroke-width:.75}
.rf{fill:${c.roof}}.rs{fill:${c.roofShade}}.rd{fill:${c.ridge}}
.th{fill:${c.thatch}}.ts{fill:${c.thatchShade}}
.wl{fill:${c.wall}}.ws{fill:${c.wallShade}}.wg{fill:${c.gable}}.wb{fill:${c.board}}
.wd{fill:${c.wood}}.wk{fill:${c.post}}.rb{fill:${c.railBack}}
.in{fill:${c.inside}}.fl{fill:${c.floor}}.gl{fill:${c.glow}}.sf{fill:${c.soffit}}.gw{fill:${c.window}}
.st{fill:${c.stone}}.mt{fill:${c.mat}}
.cr{fill:${c.red}}.cb{fill:${c.blue}}.cg{fill:${c.green}}.cy{fill:${c.yellow}}.cw{fill:${c.white}}
.sk{fill:${c.skin}}.pl{fill:${c.plaque}}.pd{fill:${c.plaqueDark}}
.tx{fill:${c.text}}.tw{fill:${c.white}}.so{fill:none;stroke:${c.seal};stroke-width:2}.mb{fill:${c.brocade}}.mbi{fill:none;stroke:${c.brocadeInk};stroke-width:.9}.tg{fill:${c.goldText}}.sl{fill:${c.seal}}
.wt{fill:${c.water}}.gd{fill:${c.ground}}.mo{fill:${c.mount}}.ms{fill:${c.mist}}
.lm{fill:${c.lamp}}.hl{fill:${c.halo}}
.bk{fill:${c.bark}}.br{fill:${c.brick}}.bk2{fill:${c.brickShade}}.pa{fill:${c.passage}}.un{fill:${c.under}}.dk{fill:${c.deck}}.ws2{fill:${c.under};opacity:.35}.lw{fill:${c.leafWash}}
.ig{stroke:${c.snake};stroke-width:3}.ig2{stroke:${c.gold};stroke-width:1}.pr{stroke:${c.pearl};stroke-width:2.8}.bd{stroke:${c.red};stroke-width:2.2}.sn{stroke:${c.snow};stroke-width:1.7}
.fr{fill:${c.fire}}.fy{fill:${c.fireCore}}.fy2{stroke:${c.fire};stroke-width:1.2}.eg{fill:${c.elephant}}.ic{fill:${c.ice}}.sc{fill:${c.screen}}
.u{fill:currentColor}
.dt{stroke:${c.leafInk};stroke-width:2.4}
.lf{stroke:${c.leaf};stroke-width:1.7;stroke-dasharray:3.4 1.5}
`;

export const palettes = {
  day: {
    name: 'day',
    silk: ['#dcc696', '#d2b983', '#c9ad74'],
    stain: '#7d5a2c',
    weave: '#6b4e24',
    water: '#8ea396',
    hill: '#8f8a72',
    css: base({
      robes: ['#efe3c8', '#8c7a63', '#5d6f78', '#a98d66', '#71563f', '#b9ac92', '#7f8f86', '#a8513c', '#d8c49a', '#4c4a48'],
      ink: '#33271b', rail: '#8f3b28', far: '#7f7459', tile: '#54493b', thatchLine: '#7a5f37', shelf: '#b89a6b',
      wave: '#6d7f78', roof: '#8f8672', roofShade: '#5a5142;opacity:.42', ridge: '#5d5344', thatch: '#c2a266', thatchShade: '#8c6c3a;opacity:.4',
      wall: '#e6d7b1', wallShade: '#c2ab7f', gable: '#a8916a', board: '#a78758', wood: '#9f754c', post: '#7d5333', railBack: '#d9c190;opacity:.55',
      inside: '#5b4630', floor: '#8a6b45', glow: 'none', soffit: '#6b5941', window: '#d9c493', stone: '#b9a884', mat: '#c9ae78',
      red: '#a63f28', blue: '#4f6f7c', green: '#6f8a5c', yellow: '#c9963c', white: '#f0e6cc', skin: '#e3bf92',
      plaque: '#e9d5a2', plaqueDark: '#4a2f1e', text: '#2a1d12', goldText: '#ecd28c', title: '#2a1d12', seal: '#a8321f',
      water: 'url(#wtg)', ground: '#cdb27c;opacity:.5', mount: 'url(#hg)', mist: '#dcc696',
      lamp: '#c2452b', halo: 'none', brocade: '#5b6b66', brocadeInk: '#b9a775', night: 'none', smoke: '#8d8574;opacity:.5', hullShade: '#4a3018;opacity:.3', near: '#c3aa76', snake: '#5f7a45', gold: '#e2bd62', pearl: '#f6efdc', snow: '#eef3ee', fire: '#d9572a', fireCore: '#f3c457', elephant: '#9a948a', ice: '#b9cdc9', screen: '#f2dca6', pole: '#7d5333', bloom: '#c0604a', bark: '#8a7152', brick: '#b3a184', brickShade: '#8c7b60', passage: '#4a3a28', under: '#5a4227', deck: '#c7a670', leafWash: '#8f9a63;opacity:.38', leafInk: '#4d553a', leaf: '#7f9258;opacity:.75',
    }),
  },
  night: {
    name: 'night',
    silk: ['#17223d', '#121b33', '#0e1529'],
    stain: '#000814',
    weave: '#4a5f94',
    water: '#35568a',
    hill: '#4a5d8c',
    css: base({
      robes: ['#4c6086', '#3a4a6c', '#6a5a3c', '#2f4468', '#54688c', '#3f3a52', '#36536a', '#7c4636', '#5a6e90', '#2a3856'],
      ink: '#d9b36a', rail: '#e07a4a', far: '#6f7a9a', tile: '#8d7a55', thatchLine: '#8d7a55', shelf: '#8a4f1c',
      wave: '#6480a8', roof: '#22304f', roofShade: '#0a1226;opacity:.5', ridge: '#1a2542', thatch: '#3a3a4a', thatchShade: '#141b30;opacity:.5',
      wall: '#2c3a5a', wallShade: '#1c2744', gable: '#18213c', board: '#33405e', wood: '#4a3a3a', post: '#5a4236', railBack: '#1c2744;opacity:.5',
      inside: '#f2b04e', floor: '#ffd98a', glow: 'url(#glow)', soffit: '#101830', window: '#e9a144', stone: '#2a3654', mat: '#3b435c',
      red: '#c4502f', blue: '#3f6a92', green: '#3f6a5e', yellow: '#d9a040', white: '#6d7fa4', skin: '#d8a86c',
      plaque: '#f3d58c', plaqueDark: '#101a33', text: '#1a1a2a', goldText: '#f3d58c', title: '#e8c77e', seal: '#d0492c',
      water: 'url(#wtg)', ground: '#1f2c4c;opacity:.5', mount: 'url(#hg)', mist: '#17223d',
      lamp: '#ff9a3c', halo: 'url(#halo)', brocade: '#3a2320', brocadeInk: '#b98a4a', night: 'inline', smoke: '#7f8fb5;opacity:.4', hullShade: '#0a1226;opacity:.45', near: '#1a2646', snake: '#7fb08a', gold: '#f3d58c', pearl: '#ffeecb', snow: '#cfe3ff', fire: '#ff7a33', fireCore: '#ffe29a', elephant: '#53608a', ice: '#5f86b8', screen: '#ffdf9a', pole: '#c98b4a', bloom: '#ff8f6a', bark: '#26304c', brick: '#27335a', brickShade: '#1a2442', passage: '#0b1020', under: '#0d1428', deck: '#2e3a5c', leafWash: '#25445a;opacity:.5', leafInk: '#4f7a6a', leaf: '#5f8f7a;opacity:.7',
    }),
  },
};
