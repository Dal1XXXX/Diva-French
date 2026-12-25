export const BG='vide cafe rue parc cuisine chambre salon metro gare musee marche cinema karaoke plage classe boulangerie atelier toits quai restaurant magasin'.split(' ');
export const COLOR='rouge bleu vert jaune noir blanc rose marron gris orange violet'.split(' ');
export const PREP='sur sous dans devant derriere gauche droite'.split(' ');
export const PEOPLE='femme homme fille garcon grand-mere grand-pere lea hugo ines paul nina karim odette blanc camille louis serveur vendeuse'.split(' ');
export const POSE='debout assis boit mange lit dessine chante danse dort court telephone ecoute marche cuisine'.split(' ');
export const MOOD='content triste fatigue fache surpris'.split(' ');
export const SMOOD='calme joie surprise triste colere pense'.split(' ');
export const OBJ='tasse theiere verre bouteille croissant baguette pain fromage beurre confiture gateau tarte crepe chocolat glace oeuf soupe salade poulet poisson pizza sucre lait pomme banane orange citron fraise raisin tomate carotte champignon assiette fourchette couteau cuillere panier chat chien oiseau lapin cheval souris vache poisson-rouge livre cahier crayon stylo pinceau palette chevalet sac valise cle telephone ordinateur montre horloge lampe bougie bouquet fleur plante parapluie lunettes cadeau lettre journal billet appareil-photo micro guitare piano violon casque vinyle ballon chapeau beret echarpe manteau robe jupe pull pantalon chemise chaussures gants table chaise lit canape armoire etagere fenetre porte miroir tapis tableau frigo voiture velo bus metro train avion bateau maison immeuble eglise tour-eiffel pont banc arbre lampadaire moulin fontaine panneau soleil nuage pluie neige vent orage lune etoile'.split(' ');
/** "cafe: table, 2 chat noir sous table" → {bg,items:[{n,k,c,pose,mood,prep,ref}]} ; ошибки — строкой */
export function parseImg(s){
  const m=String(s).match(/^([a-z-]+)\s*:\s*(.*)$/);if(!m)return'нет фона: '+s;const[,bg,rest]=m;if(!BG.includes(bg))return'неизвестный фон '+bg;
  const items=[];for(const part of rest.split(',').map(x=>x.trim()).filter(Boolean)){const w=part.split(/\s+/),it={n:1};if(/^\d+$/.test(w[0]))it.n=+w.shift();it.k=w.shift();
    if(![...OBJ,...PEOPLE].includes(it.k))return'неизвестный предмет '+it.k;
    while(w.length){const x=w.shift();if(PREP.includes(x)){it.prep=x;it.ref=w.shift();if(!it.ref)return'предлог без предмета: '+part;if(!items.some(y=>y.k===it.ref))return`«${it.ref}» не назван раньше: ${part}`}
      else if(PEOPLE.includes(it.k)&&POSE.includes(x))it.pose=x;else if(PEOPLE.includes(it.k)&&MOOD.includes(x))it.mood=x;else if(COLOR.includes(x))it.c=x;else return`непонятное слово «${x}» в «${part}»`}
    items.push(it)}
  if(!items.length)return'пустая картинка';if(items.length>6)return'слишком много предметов';return{bg,items};
}
