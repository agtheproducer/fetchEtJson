import * as dom from './utils/dom.js';
import * as api from './utils/fetch.js';

async function init(){
    const data = await api.loadJson('https://chabloz.eu/sw/films');
    console.log(data);
}
init();