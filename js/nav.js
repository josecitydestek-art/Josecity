// JOSE CITY – yol bulma işçisi: ana ekranı hiç bekletmez
import {findPath,nearest} from './world.js';let g;
onmessage=e=>{const m=e.data;if(m.grid){g=m.grid;return}postMessage({id:m.id,p:m.near?nearest(g,m.a,m.b,m.r||14):findPath(g,m.a,m.b,m.c,m.d)})};
