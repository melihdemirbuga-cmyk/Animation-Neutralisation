export type PlaybackMode='guided'|'continuous';
export type SceneAction={id:string;label:string;targetScene:number};
/** Only implemented, meaningful choices are rendered. Further branches can be added here later. */
export const interactionConfig:{defaultMode:PlaybackMode;actions:SceneAction[][]}={
  defaultMode:'guided',
  actions:[
    [{id:'next',label:'Nächste Szene',targetScene:1}],
    [{id:'next',label:'Nächste Szene',targetScene:2}],
    [{id:'next',label:'Nächste Szene',targetScene:3}],
    [{id:'next',label:'Nächste Szene',targetScene:4}],
    [{id:'next',label:'Nächste Szene',targetScene:5}],
    [{id:'restart',label:'Neu starten',targetScene:0}]
  ]
};
