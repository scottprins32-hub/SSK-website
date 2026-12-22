/* SSK Europe shop content, taken from sskeurope.ccvshop.nl (Nov 2026). Shared by all five homepage concepts. */
(function () {
  const BASE = 'https://sskeurope.ccvshop.nl';
  // The SSK Pro Custom glove customiser (repo scottprins32-hub/ssk-glove-demo).
  const CUSTOMIZER_URL = 'https://scottprins32-hub.github.io/ssk-glove-demo/';
  // The 360° walk through the showroom on Google Maps. Paste the src of Google's embed code here
  // (Google Maps, open the shop's 360° photo, Delen, Kaart insluiten); the homepage then shows the walk itself.
  // Left empty, the homepage links to the shop on Google Maps instead.
  const STORE_TOUR = 'https://www.google.com/maps/embed?pb=!4v1796763198707!6m8!1m7!1sCAoSHENJQUJJaEFGbmhmMFIwcHVLYmNocHlPVjJsUHg.!2m2!1d52.01632650354554!2d4.256607270830883!3f60!4f0!5f0.4000000000000002';  // OMNI VR, July 2026, facing the shoe wall
  // Screenshot of the customiser for the hero and walkthrough (assets/customizer/, captured from the live customiser).
  const CUSTOMIZER_IMG = '/*ASSETS*/assets/customizer/step-4.webp';
  const CZ_DIR = '/*ASSETS*/assets/customizer/';
  // The design behind each starter colourway, as the customiser's own Share button writes it into its link.
  const CZ_STATE = {"cardinal":{"lang":"nl","part":"web","bullet":5,"view":"back","colors":{"web":"20","back1":"20","back2":"20","back3":"20","back4":"20","back5":"20","back6":"20","back7":"20","back8":"20","back9":"20","palm":"20","belt":"20","lining":"20","binding":"20","welting":"10","laces":"10","thumb_loops":"10","pinky_loops":"10","stitching":"10","ring_emb":"10","pad_color":"20"},"materials":{},"hand":null,"size":"11.75\"","position":null,"pad":"None","webType":"H-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":null,"flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"sig2","picked":{},"schemaVersion":1},"zwart-goud":{"lang":"nl","part":"web","bullet":7,"view":"back","colors":{"web":"90","back1":"90","back2":"90","back3":"90","back4":"90","back5":"90","back6":"90","back7":"90","back8":"90","back9":"90","palm":"90","belt":"90","lining":"40","binding":"90","welting":"GF","laces":"90","thumb_loops":"90","pinky_loops":"90","stitching":"90","ring_emb":"39","pad_color":"90"},"materials":{},"hand":null,"size":"11.75\"","position":null,"pad":"None","webType":"H-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":null,"flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"pro","picked":{},"schemaVersion":1},"navy-columbia":{"lang":"nl","part":"web","bullet":14,"view":"back","colors":{"web":"70","back1":"70","back2":"70","back3":"70","back4":"70","back5":"70","back6":"70","back7":"70","back8":"70","back9":"70","palm":"70","belt":"70","lining":"70","binding":"65","welting":"65","laces":"65","thumb_loops":"65","pinky_loops":"65","stitching":"10","ring_emb":"95","pad_color":"70"},"materials":{},"hand":null,"size":"11.75\"","position":null,"pad":"None","webType":"H-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":null,"flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"Navy / Columbia","picked":{},"schemaVersion":1},"japan":{"lang":"nl","part":"web","bullet":7,"view":"back","colors":{"web":"71","back1":"32","back2":"32","back3":"71","back4":"71","back5":"71","back6":"71","back7":"71","back8":"71","back9":"71","palm":"71","belt":"32","lining":"71","binding":"45","welting":"45","laces":"45","thumb_loops":"45","pinky_loops":"45","stitching":"45","ring_emb":"39","pad_color":"71"},"materials":{},"hand":null,"size":"11.75\"","position":null,"pad":"None","webType":"H-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":"Japan","flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"jp","picked":{},"schemaVersion":1},"nederland":{"lang":"nl","part":"web","bullet":14,"view":"back","colors":{"web":"35","back1":"35","back2":"35","back3":"35","back4":"35","back5":"35","back6":"35","back7":"35","back8":"35","back9":"35","palm":"35","belt":"35","lining":"70","binding":"70","welting":"70","laces":"70","thumb_loops":"70","pinky_loops":"70","stitching":"70","ring_emb":"10","pad_color":"35"},"materials":{},"hand":null,"size":"11.75\"","position":null,"pad":"None","webType":"H-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":"Netherlands","flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"nl","picked":{},"schemaVersion":1},"zwart-grijs":{"lang":"nl","part":"web","bullet":10,"view":"back","colors":{"web":"90","back1":"90","back2":"90","back3":"90","back4":"90","back5":"90","back6":"90","back7":"90","back8":"90","back9":"90","palm":"90","belt":"90","lining":"90","binding":"93","welting":"93","laces":"93","thumb_loops":"93","pinky_loops":"93","stitching":"93","ring_emb":"95","pad_color":"90"},"materials":{},"hand":null,"size":"11.75\"","position":null,"pad":"None","webType":"H-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":null,"flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"Black / Grey","picked":{},"schemaVersion":1},"roze-wit":{"lang":"nl","part":"web","bullet":10,"view":"back","colors":{"web":"25","back1":"25","back2":"25","back3":"25","back4":"25","back5":"25","back6":"25","back7":"25","back8":"25","back9":"25","palm":"25","belt":"25","lining":"25","binding":"10","welting":"10","laces":"10","thumb_loops":"10","pinky_loops":"10","stitching":"10","ring_emb":"10","pad_color":"25"},"materials":{},"hand":null,"size":"11.75\"","position":null,"pad":"None","webType":"H-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":null,"flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"Pink / White","picked":{},"schemaVersion":1},"zalm-mint":{"lang":"nl","part":"web","bullet":10,"view":"back","colors":{"web":"49","back1":"49","back2":"49","back3":"49","back4":"49","back5":"49","back6":"49","back7":"49","back8":"49","back9":"49","palm":"49","belt":"49","lining":"49","binding":"52","welting":"52","laces":"52","thumb_loops":"52","pinky_loops":"52","stitching":"10","ring_emb":"52","pad_color":"49"},"materials":{},"hand":null,"size":"11.75\"","position":null,"pad":"None","webType":"H-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":null,"flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"Salmon / Mint","picked":{},"schemaVersion":1},"curacao":{"lang":"nl","part":"web","bullet":13,"view":"back","colors":{"web":"60","back1":"60","back2":"60","back3":"60","back4":"60","back5":"60","back6":"60","back7":"60","back8":"60","back9":"60","palm":"60","belt":"60","lining":"60","binding":"45","welting":"45","laces":"45","thumb_loops":"45","pinky_loops":"45","stitching":"45","ring_emb":"10","pad_color":"60"},"materials":{},"hand":null,"size":"11.75\"","position":null,"pad":"None","webType":"H-Web","thumbText":"","thumbFont":null,"thumbMain":null,"thumbOutline":null,"thumbNumber":"","circle":null,"numberColor":null,"flag":"Curaçao","flagPosition":"index","flagOther":"","pinkyText":"","withdrawnWeb":null,"startId":"cw","picked":{},"schemaVersion":1}};
  // A share link is the design as JSON, UTF-8, base64 without padding, after the #.
  const czLink = key => CUSTOMIZER_URL + (CZ_STATE[key] ? '#' + btoa(unescape(encodeURIComponent(JSON.stringify(CZ_STATE[key])))).replace(/=+$/, '') : '');
  // Starter colourways from the customiser (renders in assets/customizer/).
  const COLOURWAYS = [
    ['cardinal', 'Cardinal / Wit', '#C8102E', '#FFFFFF'],
    ['zwart-goud', 'Zwart / Goud', '#1A1A1A', '#E3AE27'],
    ['navy-columbia', 'Navy / Columbia', '#1D2947', '#8DB8E0'],
    ['nederland', 'Nederland', '#F26A21', '#1D2947'],
    ['japan', 'Japan', '#1D2947', '#E3AE27'],
    ['curacao', 'Curaçao', '#1F4FD8', '#F2C230'],
    ['roze-wit', 'Roze / Wit', '#D56A9E', '#FFFFFF'],
    ['zalm-mint', 'Zalm / Mint', '#F0A58A', '#6FD3B5'],
    ['zwart-grijs', 'Zwart / Grijs', '#1A1A1A', '#9A9A9A']
  ].map(([key, name, a, b]) => ({ key, name, a, b, img: CZ_DIR + 'glove-' + key + '.webp', url: czLink(key) }));
  const CZ_STEPS = [
    ['Start', 'Kies een startpunt: blanco of een van de kleurinspiraties.'],
    ['Hand, maat & vingerbescherming', 'Werphand, positie, maat van 11.5" tot 12.75" en een vingerpad.'],
    ['Type web', 'Van H-Web en Spiral I-Web tot Basket-Web en Trapeze-Web: elk web op je eigen handschoen.'],
    ['Kleuren', '20 onderdelen, elk in een eigen kleur. Ook crocodile pattern.'],
    ['Logo\'s', 'Kies het bullet logo op de pols, van Edge Gold tot Rainbow.'],
    ['Naam op de handschoen', 'Borduur je naam op de duim en initialen of nummer in de cirkel.'],
    ['Controleren', 'Je handschoen van vier kanten, alle keuzes op een rij, en bestellen.']
  ].map(([t, d], i) => ({ t, d, img: CZ_DIR + 'step-' + (i + 1) + '.webp' }));

  // Category and service icons, all on a 256 grid with a 16 unit line (1.5 px at 24 px).
  // Most come from Phosphor Icons (regular weight, MIT licence, see assets/icons-LICENSE.txt). Phosphor has no fielding glove,
  // bat, batting glove, catcher's mask, field or whistle, so those six are drawn here in the same weight and corner style.
  const I = {
    glove: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M92 222C58 212 32 182 32 142V106a21 21 0 0 1 42 0v30a18 18 0 0 0 36 0V66a22 22 0 0 1 44 0 22 22 0 0 1 44 0c16-4 30 8 30 28 0 56-16 98-48 116-22 12-56 20-88 12z"/><path d="M154 66v76M198 66v62M74 112h36M114 178c20 14 52 12 74-8"/></g>',
    bat: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M40 192l24 24M52 204l58-58"/><path d="M110 146c8-26 20-46 36-62l40-40a19.800 19.800 0 0 1 28 28l-40 40c-16 16-36 28-64 34z"/></g>',
    ball: '<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24ZM72.09,195.91c.82-1,1.64-1.93,2.42-2.91A8,8,0,1,0,62,183l-1.34,1.62a87.82,87.82,0,0,1,0-113.24L62,73A8,8,0,1,0,74.51,63c-.78-1-1.6-2-2.42-2.91a87.84,87.84,0,0,1,111.82,0c-.82,1-1.64,1.92-2.42,2.91A8,8,0,1,0,194,73l1.34-1.62a87.82,87.82,0,0,1,0,113.24L194,183a8,8,0,1,0-12.48,10c.78,1,1.6,1.95,2.42,2.91a87.84,87.84,0,0,1-111.82,0Zm23.8-50.59a104.5,104.5,0,0,1-4.48,17.35,8,8,0,0,1-15.09-5.34,87.1,87.1,0,0,0,3.79-14.65,8,8,0,1,1,15.78,2.64Zm0-34.64a8,8,0,0,1-6.57,9.21A8.52,8.52,0,0,1,88,120a8,8,0,0,1-7.88-6.68,87.1,87.1,0,0,0-3.79-14.65,8,8,0,0,1,15.09-5.34A104.5,104.5,0,0,1,95.89,110.68Zm78.91,56.86a8,8,0,0,1-10.21-4.87,104.5,104.5,0,0,1-4.48-17.35,8,8,0,1,1,15.78-2.64,87.1,87.1,0,0,0,3.79,14.65A8,8,0,0,1,174.8,167.54Zm-14.69-56.86a104.5,104.5,0,0,1,4.48-17.35,8,8,0,0,1,15.09,5.34,87.1,87.1,0,0,0-3.79,14.65A8,8,0,0,1,168,120a8.52,8.52,0,0,1-1.33-.11A8,8,0,0,1,160.11,110.68Z"/>',
    helmet: '<path d="M88,128a28,28,0,1,0,28,28A28,28,0,0,0,88,128Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,88,168Zm160-48H223.7A104,104,0,0,0,16,128v24a72.08,72.08,0,0,0,72,72h40a72.08,72.08,0,0,0,72-72V136h48a8,8,0,0,0,0-16Zm-64,32a56.06,56.06,0,0,1-50.46,55.72A71.87,71.87,0,0,0,160,152V136h24Zm-32-32a8,8,0,0,0-8,8v24a56,56,0,0,1-112,0V128a88,88,0,0,1,175.64-8Z"/>',
    shirt: '<path d="M247.59,61.22,195.83,33A8,8,0,0,0,192,32H160a8,8,0,0,0-8,8,24,24,0,0,1-48,0,8,8,0,0,0-8-8H64a8,8,0,0,0-3.84,1L8.41,61.22A15.76,15.76,0,0,0,1.82,82.48l19.27,36.81A16.37,16.37,0,0,0,35.67,128H56v80a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V128h20.34a16.37,16.37,0,0,0,14.58-8.71l19.27-36.81A15.76,15.76,0,0,0,247.59,61.22ZM35.67,112a.62.62,0,0,1-.41-.13L16.09,75.26,56,53.48V112ZM184,208H72V48h16.8a40,40,0,0,0,78.38,0H184Zm36.75-96.14a.55.55,0,0,1-.41.14H200V53.48l39.92,21.78Z"/>',
    hoodie: '<path d="M237.31,120.53,183,39.12A16,16,0,0,0,169.73,32H86.27A16,16,0,0,0,73,39.12L18.69,120.53a16,16,0,0,0-2.13,13.09L38,212.21A16,16,0,0,0,53.43,224H80a16,16,0,0,0,16-16V192h64v16a16,16,0,0,0,16,16h26.57A16,16,0,0,0,218,212.21l21.44-78.59A16,16,0,0,0,237.31,120.53ZM80,176V69l24,14.15V136a8,8,0,0,0,16,0V92.57l3.94,2.32a8,8,0,0,0,8.12,0L136,92.57V128a8,8,0,0,0,16,0V83.14L176,69V176ZM169.73,48l2.92,4.39L128,78.71,83.35,52.39,86.27,48ZM80,208H53.43L32,129.41l32-48V176a16,16,0,0,0,16,16Zm122.57,0H176V192a16,16,0,0,0,16-16V81.41l32,48Z"/>',
    shoe: '<path d="M231.16,166.63l-28.63-14.31A47.74,47.74,0,0,1,176,109.39V80a8,8,0,0,0-8-8,48.05,48.05,0,0,1-48-48,8,8,0,0,0-12.83-6.37L30.13,76l-.2.16a16,16,0,0,0-1.24,23.75L142.4,213.66a8,8,0,0,0,5.66,2.34H224a16,16,0,0,0,16-16V180.94A15.92,15.92,0,0,0,231.16,166.63ZM224,200H151.37L40,88.63l12.87-9.76,38.79,38.79A8,8,0,0,0,103,106.34L65.74,69.11l40-30.31A64.15,64.15,0,0,0,160,87.5v21.89a63.65,63.65,0,0,0,35.38,57.24L224,180.94ZM70.8,184H32a8,8,0,0,1,0-16H70.8a8,8,0,1,1,0,16Zm40,24a8,8,0,0,1-8,8H48a8,8,0,0,1,0-16h54.8A8,8,0,0,1,110.8,208Z"/>',
    mask: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M72 48h112a24 24 0 0 1 24 24v56a80 80 0 0 1-160 0V72a24 24 0 0 1 24-24z"/><path d="M48 100h160M50 148h156M100 48v155M156 48v155"/></g>',
    bag: '<path d="M168,40.58V32A24,24,0,0,0,144,8H112A24,24,0,0,0,88,32v8.58A56.09,56.09,0,0,0,40,96V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V96A56.09,56.09,0,0,0,168,40.58ZM112,24h32a8,8,0,0,1,8,8v8H104V32A8,8,0,0,1,112,24Zm56,136H88v-8a8,8,0,0,1,8-8h64a8,8,0,0,1,8,8ZM88,176h48v8a8,8,0,0,0,16,0v-8h16v40H88Zm112,40H184V152a24,24,0,0,0-24-24H96a24,24,0,0,0-24,24v64H56V96A40,40,0,0,1,96,56h64a40,40,0,0,1,40,40V216ZM152,88a8,8,0,0,1-8,8H112a8,8,0,0,1,0-16h32A8,8,0,0,1,152,88Z"/>',
    base: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M128 204L32 108a136 136 0 0 1 192 0z"/><path d="M88 164l40-40 40 40"/></g>',
    cap: '<path d="M128,24h0A104.12,104.12,0,0,0,24,128v56a24,24,0,0,0,24,24,24.11,24.11,0,0,0,14.18-4.64C74.33,194.53,95.6,184,128,184s53.67,10.52,65.81,19.35A24,24,0,0,0,232,184V128A104.12,104.12,0,0,0,128,24Zm88,104v8.87a166,166,0,0,0-40.94-18.22A167,167,0,0,0,146.19,41.9,88.14,88.14,0,0,1,216,128ZM128,44.27a152.47,152.47,0,0,1,30.4,70.46,170.85,170.85,0,0,0-60.84,0A153.31,153.31,0,0,1,128,44.27ZM109.81,41.9a167,167,0,0,0-28.87,76.76A166,166,0,0,0,40,136.88V128A88.14,88.14,0,0,1,109.81,41.9ZM211.66,191.11a8,8,0,0,1-8.44-.69C189.16,180.2,164.7,168,128,168S66.84,180.2,52.78,190.42a8,8,0,0,1-8.44.69A7.77,7.77,0,0,1,40,184V156.07a152,152,0,0,1,176,0V184A7.77,7.77,0,0,1,211.66,191.11Z"/>',
    whistle: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M104 96h112a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8h-61.400A52 52 0 1 1 104 96z"/><circle cx="104" cy="148" r="12" fill="currentColor" stroke="none"/><path d="M44 68l14 14M88 40l6 20"/></g>',
    bglove: '<g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" stroke="none" d="M188,88a27.75,27.75,0,0,0-12,2.71V60a28,28,0,0,0-41.36-24.6A28,28,0,0,0,80,44v6.71A27.75,27.75,0,0,0,68,48,28,28,0,0,0,40,76v76a88,88,0,0,0,176,0V116A28,28,0,0,0,188,88Zm12,64a72,72,0,0,1-144,0V76a12,12,0,0,1,24,0v44a8,8,0,0,0,16,0V44a12,12,0,0,1,24,0v68a8,8,0,0,0,16,0V60a12,12,0,0,1,24,0v68.67A48.08,48.08,0,0,0,120,176a8,8,0,0,0,16,0,32,32,0,0,1,32-32,8,8,0,0,0,8-8V116a12,12,0,0,1,24,0Z"/><path d="M70 192h116"/></g>',
    tag: '<path d="M243.31,136,144,36.69A15.86,15.86,0,0,0,132.69,32H40a8,8,0,0,0-8,8v92.69A15.86,15.86,0,0,0,36.69,144L136,243.31a16,16,0,0,0,22.63,0l84.68-84.68a16,16,0,0,0,0-22.63Zm-96,96L48,132.69V48h84.69L232,147.31ZM96,84A12,12,0,1,1,84,72,12,12,0,0,1,96,84Z"/>',
    star: '<path d="M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z"/>',
    sun: '<path d="M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z"/>',
    trophy: '<path d="M232,64H208V48a8,8,0,0,0-8-8H56a8,8,0,0,0-8,8V64H24A16,16,0,0,0,8,80V96a40,40,0,0,0,40,40h3.65A80.13,80.13,0,0,0,120,191.61V216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V191.58c31.94-3.23,58.44-25.64,68.08-55.58H208a40,40,0,0,0,40-40V80A16,16,0,0,0,232,64ZM48,120A24,24,0,0,1,24,96V80H48v32q0,4,.39,8Zm144-8.9c0,35.52-29,64.64-64,64.9a64,64,0,0,1-64-64V56H192ZM232,96a24,24,0,0,1-24,24h-.5a81.81,81.81,0,0,0,.5-8.9V80h24Z"/>',
    truck: '<path d="M255.42,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A7.94,7.94,0,0,0,255.42,117ZM192,88h34.58l9.6,24H192ZM32,72H176v64H32ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208Zm81-24H111a32,32,0,0,0-62,0H32V152H176v12.31A32.11,32.11,0,0,0,161,184Zm31,24a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm48-24H223a32.06,32.06,0,0,0-31-24V128h48Z"/>',
    shield: '<path d="M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm0,72c0,37.07-13.66,67.16-40.6,89.42A129.3,129.3,0,0,1,128,223.62a128.25,128.25,0,0,1-38.92-21.81C61.82,179.51,48,149.3,48,112l0-56,160,0ZM82.34,141.66a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32l-56,56a8,8,0,0,1-11.32,0Z"/>',
    pin: '<path d="M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z"/>',
    needle: '<path d="M189.66,66.34a8,8,0,0,1,0,11.32l-16,16a8,8,0,0,1-11.32-11.32l16-16A8,8,0,0,1,189.66,66.34ZM224,72a39.71,39.71,0,0,1-11.72,28.28l-24,24a8,8,0,0,1-4.3,2.23c-51.49,8.84-137.46,94.28-138.32,95.15h0a8,8,0,0,1-11.31-11.32h0C36,208.73,120.69,123.28,129.49,72a8,8,0,0,1,2.23-4.3l24-24A40,40,0,0,1,224,72Zm-16,0a24,24,0,0,0-41-17L144.77,77.29c-4.41,21.15-18.9,46.19-35.49,69.43,23.24-16.59,48.28-31.08,69.43-35.49L201,89A23.85,23.85,0,0,0,208,72Z"/>',
    ruler: '<path d="M235.32,73.37,182.63,20.69a16,16,0,0,0-22.63,0L20.68,160a16,16,0,0,0,0,22.63l52.69,52.68a16,16,0,0,0,22.63,0L235.32,96A16,16,0,0,0,235.32,73.37ZM84.68,224,32,171.31l32-32,26.34,26.35a8,8,0,0,0,11.32-11.32L75.31,128,96,107.31l26.34,26.35a8,8,0,0,0,11.32-11.32L107.31,96,128,75.31l26.34,26.35a8,8,0,0,0,11.32-11.32L139.31,64l32-32L224,84.69Z"/>'
  };
  const CATEGORY_PICTOGRAMS = {
    bat: 'knuppels', bag: 'tassen', glove: 'handschoenen', ball: 'ballen',
    helmet: 'helmen', bglove: 'slaghandschoenen', shirt: 'clubkleding', apparel: 'kleding', shoe: 'schoenen',
    mask: 'catcher', base: 'veld', whistle: 'scheidsrechter', cap: 'accessoires'
  };
  function icon(name, cls) {
    if (Object.hasOwn(CATEGORY_PICTOGRAMS, name)) {
      const path = `/*ASSETS*/assets/category-icons/${CATEGORY_PICTOGRAMS[name]}.png`;
      return `<svg class="${cls || 'ico'}" viewBox="0 0 64 64" aria-hidden="true" style="background:currentColor;mask:url('${path}') center / contain no-repeat"></svg>`;
    }
    return `<svg class="${cls || 'ico'}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${I[name] || I.ball}</svg>`;
  }

  const NAV = [
    ['Clubkleding', 'shirt', '/Webwinkel-Category-5743459/Clubkleding.html', 'Teamkleding voor jouw vereniging'],
    ['Kleding', 'apparel', '/Webwinkel-Category-5784653/Kleding.html', 'Jerseys, broeken, jassen, petten'],
    ['Ballen', 'ball', '/Webwinkel-Category-5758263/Ballen.html', 'Honkballen en softballen'],
    ['Knuppels', 'bat', '/Webwinkel-Category-5784631/Knuppels.html', 'BB-COR, composite, hout, fastpitch'],
    ['Handschoenen', 'glove', '/Webwinkel-Category-5784651/Handschoenen.html', 'Veld, catcher, eerste honk, training'],
    ['Schoenen', 'shoe', '/Webwinkel-Category-5725725/Schoenen.html', 'Spikes en turfs'],
    ['Helmen', 'helmet', '/Webwinkel-Category-5725835/Helmen.html', 'Slag- en coachhelmen'],
    ['Slaghandschoenen', 'bglove', '/Webwinkel-Category-5784991/Slaghandschoenen.html', 'Grip aan de knuppel'],
    ['Catcher', 'mask', '/Webwinkel-Category-5784701/Catcher.html', 'Masker, bodyprotector, scheenbeschermers'],
    ['Veld', 'base', '/Webwinkel-Category-5784707/Veld.html', 'Bases, netten, onderhoud'],
    ['Scheidsrechter', 'whistle', '/Webwinkel-Category-5784989/Scheidsrechter.html', 'Umpire gear'],
    ['Tassen', 'bag', '/Webwinkel-Category-5728421/Tassen.html', 'Bat bags en backpacks'],
    ['Accessoires', 'cap', '/Webwinkel-Category-5856307/Accessoires.html', 'Alles voor de dugout'],
    ['Outlet', 'tag', '/Webwinkel-Category-10665083/Outlet.html', 'Tot 50% korting'],
    ['New Arrivals', 'star', '/New-Arrivals', 'Net binnen'],
    ['Zomer Korting', 'sun', '/Zomer-Korting', 'Zomerdeals'],
    ['Hoofdklasse Holland Series 2026', 'trophy', '/Hoofdklasse-Holland-Series', 'De collectie van de Holland Series']
  ].map(([name, icon, url, sub]) => {
    // Every category has its own page on this site (built from src/catalog/<slug>.json); `shop` is the same category in the live shop.
    const slug = name.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return { name, icon, slug, sub, shop: url.startsWith('/') ? BASE + url : url, url: '/*ASSETS*/' + slug + '/' };
  });
  NAV[16].sub = 'De collectie van de Holland Series';

  const CAT_IMG = {
    'Handschoenen': BASE + '/Files/2/81000/81585/CategoryPhotos/1200x630/5784651.png',
    'Ballen': BASE + '/Files/2/81000/81585/CategoryPhotos/1200x630/5758263.png',
    'Helmen': BASE + '/Files/2/81000/81585/CategoryPhotos/1200x630/5725835.png',
    'New Arrivals': BASE + '/Files/2/81000/81585/CategoryPhotos/1200x630/33411954.png',
    'Outlet': BASE + '/Files/2/81000/81585/CategoryPhotos/1200x630/10665083.png'
  };
  // build.py puts the first product photo of every category in window.SSK_CATIMG (slug -> assets/thumbs/...).
  NAV.forEach(n => { const t = (window.SSK_CATIMG || {})[n.slug]; n.img = t ? '/*ASSETS*/' + t : ''; });

  // Product photos (og:image from each product page). The values are the shop's file names.
  // A copy of each photo lives in assets/products/<id>.jpg (fetched by .github/workflows/product-photos.yml);
  // if that copy is missing the page falls back to the live shop, then to a neutral placeholder.
  const PH = '';
  const REMOTE = BASE + '/Files/2/81000/81585/ProductPhotos/1200x630/';
  const LOCAL = '/*ASSETS*/assets/products/';
  const PHOTO = {
  'Rawlings-Pro-Preferred-Mike-Trout-12.75-Outfield-Glove-Black/Gray-RHT': PH + '2401957967.png',
  'Wilson-A2K-FALL-2024-B23-BLACK-12%E2%80%9D': PH + '2105045046.jpg',
  'Rawlings-Heart-of-the-Hide-33.5-Catcher-Glove-Black/Red/Splatter-RHT': PH + '2366995640.png',
  'Rawlings-Heart-Of-The-Hide-13-First-Base-Glove-Tan/Black-RHT': PH + '2366995622.png',
  'Easton-Ghost-Advanced-2026-10': PH + '2363268062.png',
  'Rawlings-Mantra-2026-10': PH + '2363268137.png',
  'DeMarini-The-Goods-26-BBCOR-3': PH + '2354495435.png',
  'Easton-Hype-Fire-2026-USA-5': PH + '2363268023.png',
  'CBB96-Champro-9-Control-Flight-Ball': PH + '400387691.jpg',
  'Champro-CSB24Y-12-Slowpitch-Softball': PH + '2097276075.jpg',
  'Baseball-Nordics-Weighted-Plyo-Ball-Set': PH + '2120016678.jpg',
  'Champro-Contour-Fit-Body-Protector-14.5-Navy': PH + '274531413.jpg',
  'Champro-Pro-Plus-Catcher-Helmet-Silver-Adult-Navy': PH + '2123885808.jpg',
  'Easton-Walk-Off-Army-Camo-Batting-Gloves': PH + '641473022.jpg',
  'Rawlings-Pro-Preferred-Vladimir-Guerrero-Jr-13-First-Base-Glove-Navy/Scarlet-RHT': PH + '2410112359.png',
  'Rawlings-Heart-of-the-Hide-Fun-Burst-2.0-11.5-Infield-Glove-Navy/Mint-RHT': PH + '2410154631.png',
  'Wilson-A2000-M23SS-33.5%E2%80%9D-Catcher-Glove-Seafoam/Black/Pink': PH + '2382787655.png',
  'Rawlings-RX2-Matte-Batting-Helmet-Navy': PH + '2382794561.png',
  'Rawlings-RX2-Gloss-Batting-Helmet-Black': PH + '2382805259.png',
  'GDN200-SSK-Baseball': PH + '2417010134.png',
    'GDN100-SSK-Baseball': PH + '2417010101.png',
    'Rawlings-REV1X-34-Catcher-Glove-Columbia-blue/Black/Pink-RHT': PH + '2410122391.png',
    'Rawlings-RX2-Gloss-Batting-Helmet-Scarlet': PH + '2382805112.png',
    'Rawlings-RX2-Matte-Batting-Helmet-Dark-Green': PH + '2382795494.png',
    'Rawlings-REV1X-12.75-Outfield-Glove-Columbia-Blue/Purple/Pink-RHT': PH + '2410115931.png',
    'Rawlings-Heart-Of-The-Hide-13-First-Base-Glove-Mint/Hot-Pink/Pink/Columbia-Blue': PH + '2382824876.png',
    'Rawlings-Heart-of-the-Hide-Fun-Burst-2.0-11.5-Infield-Glove-Camel/Columbia-Blue/Pink-RHT': PH + '2410156659.png',
    'FP27-Louisville-Slugger-Air-Gold-Ultra-Light-Aluminium-Softbal-Knuppel-%2834/24%29': PH + '1034731165.jpg'
  };
  const LOGO = BASE + '/Files/2/81000/81585/Protom/3046376/Media/300x300/ssk%20logo_nl.jpg';
  // c = colourway used for the product tile when no photo is available
  // A product's key is its path in the shop, decoded. The product page on this site takes it as ?p=<key>;
  // scripts/fetch_products.py keys the product files by the same string, so a link needs no lookup table.
  const pkey = u => u.replace(BASE + '/', '').replace(/(%[0-9A-Fa-f]{2})+/g, m => { try { return decodeURIComponent(m); } catch (e) { return m; } });
  const plink = u => u.indexOf(BASE + '/') === 0 ? '/*ASSETS*/product/?p=' + encodeURIComponent(pkey(u)).replace(/%2F/g, '/') : u;
  const P = (brand, name, price, was, icon, c, tag, url) => ({ brand, name, price, was, icon, c, tag, shop: BASE + '/' + url, url: plink(BASE + '/' + url), photo: PHOTO[url] ? LOCAL + PHOTO[url].replace(/\.\w+$/, '.jpg') : '', remote: PHOTO[url] ? REMOTE + PHOTO[url] : '' });
  const PRODUCTS = {
    homeHero: [
      P('Champro', 'Wildcard Two Button Jersey Scarlet', 24, 0, 'shirt', ['#c8102e'], 'Kleding', 'Champro-Wildcard-Two-Button-Jersey-Scarlet'),
      P('SSK', 'PA JAP Open Bottom Baseball Pants Grey', 65, 0, 'shirt', ['#8c8f95'], 'Kleding', 'SSK-PA-JAP-Open-Bottom-Baseball-Pants-Grey'),
      P('Rawlings', 'REV1X 12" Infield Glove Blue RHT', 474.95, 0, 'glove', ['#3567a6'], '', 'REVFL12-'),
      P('Easton', 'Havoc 2026 USA -10', 84.95, 0, 'bat', ['#a8391c'], '', 'Easton-Havoc-2026-USA-10'),
      P('Champro', 'Junior Rookie Batting Helmet Navy', 49.95, 0, 'helmet', ['#1b2944'], '', 'Champro-Junior-Rookie-Batting-Helmet-Navy')
    ],
    gloves: [
      P('Rawlings', 'Pro Preferred Vladimir Guerrero Jr 13" First Base Glove Navy/Scarlet RHT', 499.95, 0, 'glove', ['#1d2947', '#b3222b'], 'Nieuw', 'Rawlings-Pro-Preferred-Vladimir-Guerrero-Jr-13-First-Base-Glove-Navy/Scarlet-RHT'),
      P('Rawlings', 'Heart of the Hide Fun Burst 2.0 11.5" Infield Glove Navy/Mint RHT', 449.95, 0, 'glove', ['#1d2947', '#8fd9c0'], 'Nieuw', 'Rawlings-Heart-of-the-Hide-Fun-Burst-2.0-11.5-Infield-Glove-Navy/Mint-RHT'),
      P('Wilson', 'A2000 M23SS 33.5" Catcher Glove Seafoam/Black/Pink', 379.95, 0, 'glove', ['#9fd6c8', '#e58fa6'], 'Nieuw', 'Wilson-A2000-M23SS-33.5%E2%80%9D-Catcher-Glove-Seafoam/Black/Pink'),
      P('Rawlings', 'REV1X 34" Catcher Glove Columbia blue/Black/Pink RHT', 494.95, 0, 'glove', ['#8db8e0', '#1b1a19'], 'Nieuw', 'Rawlings-REV1X-34-Catcher-Glove-Columbia-blue/Black/Pink-RHT'),
      P('Rawlings', 'REV1X 12.75" Outfield Glove Columbia Blue/Purple/Pink RHT', 494.95, 0, 'glove', ['#8db8e0', '#6b4fa0'], 'Nieuw', 'Rawlings-REV1X-12.75-Outfield-Glove-Columbia-Blue/Purple/Pink-RHT'),
      P('Rawlings', 'Heart Of The Hide 13" First Base Glove Mint/Hot Pink/Pink/Columbia Blue', 429.95, 0, 'glove', ['#8fd9c0', '#e58fa6'], 'Nieuw', 'Rawlings-Heart-Of-The-Hide-13-First-Base-Glove-Mint/Hot-Pink/Pink/Columbia-Blue'),
      P('Rawlings', 'Heart of the Hide Fun Burst 2.0 11.5" Infield Glove Camel/Columbia Blue/Pink RHT', 449.95, 0, 'glove', ['#c9935b', '#8db8e0'], 'Nieuw', 'Rawlings-Heart-of-the-Hide-Fun-Burst-2.0-11.5-Infield-Glove-Camel/Columbia-Blue/Pink-RHT')
    ],
    helmets: [
      P('Rawlings', 'RX2 Gloss Batting Helmet Black', 64.95, 0, 'helmet', ['#1b1a19', '#80827f'], 'Nieuw', 'Rawlings-RX2-Gloss-Batting-Helmet-Black'),
      P('Rawlings', 'RX2 Gloss Batting Helmet Scarlet', 64.95, 0, 'helmet', ['#b3222b', '#1b1a19'], 'Nieuw', 'Rawlings-RX2-Gloss-Batting-Helmet-Scarlet'),
      P('Rawlings', 'RX2 Matte Batting Helmet Navy', 69.95, 0, 'helmet', ['#1d2947', '#80827f'], 'Nieuw', 'Rawlings-RX2-Matte-Batting-Helmet-Navy'),
      P('Rawlings', 'RX2 Matte Batting Helmet Dark Green', 69.95, 0, 'helmet', ['#24452f', '#80827f'], 'Nieuw', 'Rawlings-RX2-Matte-Batting-Helmet-Dark-Green')
    ],
    more: [
      P('Rawlings', 'Pro Preferred Mike Trout 12.75" Outfield Glove Black/Gray RHT', 499.95, 0, 'glove', ['#1b1a19', '#80827f'], '', 'Rawlings-Pro-Preferred-Mike-Trout-12.75-Outfield-Glove-Black/Gray-RHT'),
      P('Wilson', 'A2K Fall 2024 B23 12" Pitcher Glove Black/Red RHT', 475.00, 0, 'glove', ['#1b1a19', '#b3222b'], '', 'Wilson-A2K-FALL-2024-B23-BLACK-12%E2%80%9D'),
      P('Rawlings', 'Heart of the Hide 33.5" Catcher Glove Black/Red/Splatter RHT', 449.95, 0, 'glove', ['#1b1a19', '#b3222b'], '', 'Rawlings-Heart-of-the-Hide-33.5-Catcher-Glove-Black/Red/Splatter-RHT'),
      P('Rawlings', 'Heart of the Hide 13" First Base Glove Tan/Black RHT', 449.95, 0, 'glove', ['#c9935b', '#1b1a19'], '', 'Rawlings-Heart-Of-The-Hide-13-First-Base-Glove-Tan/Black-RHT')
    ],
    bats: [
      P('Easton', 'Ghost Advanced 2026 -10', 544.95, 0, 'bat', ['#1b1a19', '#80827f'], 'Nieuw', 'Easton-Ghost-Advanced-2026-10'),
      P('Rawlings', 'Mantra 2026 -10', 539.95, 0, 'bat', ['#1b1a19', '#80827f'], 'Nieuw', 'Rawlings-Mantra-2026-10'),
      P('DeMarini', 'The Goods 26 BBCOR -3', 529.95, 0, 'bat', ['#1b1a19', '#80827f'], 'Nieuw', 'DeMarini-The-Goods-26-BBCOR-3'),
      P('Easton', 'Hype Fire 2026 USA -5', 449.95, 0, 'bat', ['#1b1a19', '#80827f'], 'Nieuw', 'Easton-Hype-Fire-2026-USA-5')
    ],
    balls: [
      P('SSK', 'GDN100 - SSK Baseball', 4.95, 5.95, 'ball', ['#efe9df', '#b3222b'], 'Sale', 'GDN100-SSK-Baseball'),
      P('SSK', 'GDN200 - SSK Baseball', 5.95, 6.95, 'ball', ['#efe9df', '#b3222b'], 'Sale', 'GDN200-SSK-Baseball'),
      P('Champro', 'CBB96 - Champro 9" Control Flight Ball', 9.00, 0, 'ball', ['#efe9df', '#b3222b'], '', 'CBB96-Champro-9-Control-Flight-Ball'),
      P('Baseball Nordics', 'Weighted Plyo Ball Set', 65.00, 0, 'ball', ['#2a2a2a', '#e3ae27'], '', 'Baseball-Nordics-Weighted-Plyo-Ball-Set')
    ],
    outlet: [
      P('Louisville Slugger', 'FP27 Air Gold Ultra Light Aluminium Softbal Knuppel (34/24)', 100.00, 200.00, 'bat', ['#d9b44a', '#1b1a19'], '−50%', 'FP27-Louisville-Slugger-Air-Gold-Ultra-Light-Aluminium-Softbal-Knuppel-%2834/24%29'),
      P('Champro', 'Contour Fit Body Protector 14.5" Navy', 37.50, 75.00, 'mask', ['#1d2947', '#80827f'], '−50%', 'Champro-Contour-Fit-Body-Protector-14.5-Navy'),
      P('Champro', 'Pro-Plus Catcher Helmet Silver Adult Navy', 70.00, 95.00, 'mask', ['#9aa3ad', '#1d2947'], '−26%', 'Champro-Pro-Plus-Catcher-Helmet-Silver-Adult-Navy'),
      P('Easton', 'Walk-Off Army Camo Batting Gloves', 30.00, 40.00, 'bglove', ['#4f5a3a', '#8a8a6a'], '−25%', 'Easton-Walk-Off-Army-Camo-Batting-Gloves')
    ]
  };

  const BRANDS = ['SSK', 'Rawlings', 'Wilson', 'Easton', 'DeMarini', 'Louisville Slugger', 'Champro', 'Evoshield'];
  const HOURS = [['Maandag', 'Gesloten'], ['Dinsdag', '12:00 – 16:30'], ['Woensdag', '10:00 – 17:30'], ['Donderdag', '12:00 – 16:30'], ['Vrijdag', '12:00 – 20:30'], ['Zaterdag', '10:00 – 16:00'], ['Zondag', 'Gesloten']];
  // Information pages of the shop, with their real URLs.
  const PAGES = [
    ['Openingstijden', '/Openingstijden'], ['Algemene voorwaarden', '/Webwinkel-Page-944655/Algemene-voorwaarden.html'],
    ['Privacy Verklaring', '/Privacy-Verklaring'], ['Prijslijst', '/Webwinkel-Page-1008707/Prijslijst.html'],
    ['Levertijden', '/Webwinkel-Page-1182239/Levertijden.html'], ['Retour Zenden', '/Webwinkel-Page-1182445/Retour-Zenden.html'],
    ['Niet Te Ruilen', '/Webwinkel-Page-1164549/Niet-Te-Ruilen.html'], ['Maten', '/Maten'], ['Garantie', '/Garantie'],
    ['3D Geborduurde Caps en Sublimatie Jerseys', '/3d-borduring'], ['Was Voorschrift', '/Webwinkel-Page-4237210/Was-Voorschrift.html'],
    ['Welke Bal Koopt U?', '/Welke-bal-koopt-U-'], ['Bedrukken Kleding / Caps', '/SSK-HQ-Gloves'],
    ['Voorverkoop Aanbieding Ballen 2027', '/Voorverkoop-Aanbieding-Ballen-2027']
  ];
  const PAGE = Object.fromEntries(PAGES.map(([n, u]) => [n, BASE + u]));
  // The shop has no brand pages; each brand links to the shop's search for it.
  const brandUrl = b => BASE + '/website/index.php?Show=Search&KeyWord=' + encodeURIComponent(b);
  const SHOP = { search: BASE + '/website/index.php?Show=Search&KeyWord=', cart: BASE + '/website/index.php?Show=WebShopBasket', account: BASE + '/website/index.php?Show=WebShopUserLogin', maps: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('SSK Europe, Heulweg 128B, Kwintsheul'), directions: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Heulweg 128B, 2295 KK Kwintsheul') };
  const CONTACT = { name: 'SSK European Baseball Center', street: 'Heulweg 128B', city: '2295 KK Kwintsheul', phone: '+31 174 501 888', email: 'info@sskeurope.com', instagram: 'https://www.instagram.com/ssk_europe', facebook: 'https://www.facebook.com/SSK-Europe-1806900749536624/' };
  const LEAD = [['Op voorraad (webshop)', '3 – 5 werkdagen'], ['Bedrukken op voorraad', '+ 3 – 5 werkdagen'], ['Standaard wedstrijdkleding', '30 – 35 werkdagen'], ['Speciale broeken', '36 – 45 werkdagen'], ['Club- en studentenjassen', '36 – 45 werkdagen']];

  const eur = n => '€ ' + n.toFixed(2).replace('.', ',');
  // Image with graceful fallback: if the shop image fails, the tile keeps its icon.
  const img = (src, alt) => src ? `<img src="${src}" alt="${alt}" loading="lazy" onerror="this.remove()">` : '';

  window.SSK = { ROOT: '/*ASSETS*/' || './', pkey, plink, brandUrl, LOGO, BASE, CUSTOMIZER_URL, CUSTOMIZER_IMG, STORE_TOUR, COLOURWAYS, CZ_STEPS, PAGE, SHOP, NAV, PRODUCTS, BRANDS, HOURS, PAGES, CONTACT, LEAD, icon, eur, img };
})();
