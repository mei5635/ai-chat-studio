// 第三批插圖的圖。檔案較大，由 artStore.ts 另外下載，不會拖慢開啟 app。
import { animalArt } from './artAnimal';
import { foodArt } from './artFood';
import { lifeArt } from './artLife';
import { oddArt } from './artOdd';
import { viewArt } from './artView';

export default { ...viewArt, ...foodArt, ...animalArt, ...lifeArt, ...oddArt };
