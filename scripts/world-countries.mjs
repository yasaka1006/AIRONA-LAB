import { WORLD_ALIASES } from './world-aliases.mjs';

/** Japan-recognized countries in this quiz (197). `ne` is Natural Earth ADM0_A3. */
const WORLD_COUNTRY_ROWS = [
  { ne: 'AFG', id: 'アフガニスタン', names: ['アフガニスタン', 'あふがにすたん'] },
  { ne: 'ALB', id: 'アルバニア', names: ['アルバニア', 'あるばにあ'] },
  { ne: 'DZA', id: 'アルジェリア', names: ['アルジェリア', 'あるじぇりあ'] },
  { ne: 'AND', id: 'アンドラ', names: ['アンドラ', 'あんどら'] },
  { ne: 'AGO', id: 'アンゴラ', names: ['アンゴラ', 'あんごら'] },
  { ne: 'ATG', id: 'アンティグア・バーブーダ', names: ['アンティグア・バーブーダ', 'あんてぃぐあばーぶーだ', 'アンティグアバーブーダ', 'アンティグア'] },
  { ne: 'ARG', id: 'アルゼンチン', names: ['アルゼンチン', 'あるぜんちん'] },
  { ne: 'ARM', id: 'アルメニア', names: ['アルメニア', 'あるめにあ'] },
  { ne: 'AUS', id: 'オーストラリア', names: ['オーストラリア', 'おーすとらりあ', '豪州'] },
  { ne: 'AUT', id: 'オーストリア', names: ['オーストリア', 'おーすとりあ'] },
  { ne: 'AZE', id: 'アゼルバイジャン', names: ['アゼルバイジャン', 'あぜるばいじゃん'] },
  { ne: 'BHS', id: 'バハマ', names: ['バハマ', 'ばはま'] },
  { ne: 'VAT', id: 'バチカン', names: ['バチカン', 'ばちかん'] },
  { ne: 'BHR', id: 'バーレーン', names: ['バーレーン', 'ばーれーん', 'バーレン'] },
  { ne: 'BGD', id: 'バングラデシュ', names: ['バングラデシュ', 'ばんぐらでしゅ'] },
  { ne: 'BRB', id: 'バルバドス', names: ['バルバドス', 'ばるばどす'] },
  { ne: 'BLR', id: 'ベラルーシ', names: ['ベラルーシ', 'べらるーし', 'ベラルーシ共和国'] },
  { ne: 'BEL', id: 'ベルギー', names: ['ベルギー', 'べるぎー'] },
  { ne: 'BLZ', id: 'ベリーズ', names: ['ベリーズ', 'べりーず'] },
  { ne: 'BEN', id: 'ベナン', names: ['ベナン', 'べなん'] },
  { ne: 'BTN', id: 'ブータン', names: ['ブータン', 'ぶーたん'] },
  { ne: 'BOL', id: 'ボリビア', names: ['ボリビア', 'ぼりびあ'] },
  { ne: 'BIH', id: 'ボスニア・ヘルツェゴビナ', names: ['ボスニア・ヘルツェゴビナ', 'ぼすにあへるつぇごびな', 'ボスニアヘルツェゴビナ', 'ボスニア'] },
  { ne: 'BWA', id: 'ボツワナ', names: ['ボツワナ', 'ぼつわな'] },
  { ne: 'BRA', id: 'ブラジル', names: ['ブラジル', 'ぶらじる'] },
  { ne: 'BRN', id: 'ブルネイ', names: ['ブルネイ', 'ぶるねい'] },
  { ne: 'BGR', id: 'ブルガリア', names: ['ブルガリア', 'ぶるがりあ'] },
  { ne: 'BFA', id: 'ブルキナファソ', names: ['ブルキナファソ', 'ぶるきなふぁそ'] },
  { ne: 'BDI', id: 'ブルンジ', names: ['ブルンジ', 'ぶるんじ'] },
  { ne: 'CPV', id: 'カーボベルデ', names: ['カーボベルデ', 'かーぼべるで'] },
  { ne: 'KHM', id: 'カンボジア', names: ['カンボジア', 'かんぼじあ'] },
  { ne: 'CMR', id: 'カメルーン', names: ['カメルーン', 'かめるーん'] },
  { ne: 'CAN', id: 'カナダ', names: ['カナダ', 'かなだ'] },
  { ne: 'CAF', id: '中央アフリカ', names: ['中央アフリカ', 'ちゅうおうあふりか', 'ちゆうおうあふりか', '中央アフリカ共和国'] },
  { ne: 'TCD', id: 'チャド', names: ['チャド', 'ちゃど'] },
  { ne: 'CHL', id: 'チリ', names: ['チリ', 'ちり'] },
  { ne: 'CHN', id: '中国', names: ['中国', 'ちゅうごく', 'ちゆうごく', '中華人民共和国'] },
  { ne: 'COL', id: 'コロンビア', names: ['コロンビア', 'ころんびあ'] },
  { ne: 'COM', id: 'コモロ', names: ['コモロ', 'こもろ'] },
  { ne: 'COG', id: 'コンゴ共和国', names: ['コンゴ共和国', 'こんごきょうわこく', 'コンゴ'] },
  { ne: 'COD', id: 'コンゴ民主共和国', names: ['コンゴ民主共和国', 'こんごみんしゅきょうわこく', 'コンゴ民主', 'コンゴみんしゅきょうわこく'] },
  { ne: 'CRI', id: 'コスタリカ', names: ['コスタリカ', 'こすたりか'] },
  { ne: 'KOS', id: 'コソボ', names: ['コソボ', 'こそぼ'] },
  { ne: 'CIV', id: 'コートジボワール', names: ['コートジボワール', 'こーとじぼわーる', '象牙海岸', 'ぞうげかいがん'] },
  { ne: 'HRV', id: 'クロアチア', names: ['クロアチア', 'くろあちあ'] },
  { ne: 'CUB', id: 'キューバ', names: ['キューバ', 'きゅーば'] },
  { ne: 'CYP', id: 'キプロス', names: ['キプロス', 'きぷろす'] },
  { ne: 'CZE', id: 'チェコ', names: ['チェコ', 'ちぇこ', 'チェコ共和国'] },
  { ne: 'DNK', id: 'デンマーク', names: ['デンマーク', 'でんまーく'] },
  { ne: 'DJI', id: 'ジブチ', names: ['ジブチ', 'じぶち'] },
  { ne: 'DMA', id: 'ドミニカ国', names: ['ドミニカ国', 'どみにかこく'] },
  { ne: 'DOM', id: 'ドミニカ共和国', names: ['ドミニカ共和国', 'どみにかきょうわこく'] },
  { ne: 'ECU', id: 'エクアドル', names: ['エクアドル', 'えくあどる'] },
  { ne: 'EGY', id: 'エジプト', names: ['エジプト', 'えじぷと'] },
  { ne: 'SLV', id: 'エルサルバドル', names: ['エルサルバドル', 'えるさるばどる'] },
  { ne: 'GNQ', id: '赤道ギニア', names: ['赤道ギニア', 'せきどうぎにあ'] },
  { ne: 'ERI', id: 'エリトリア', names: ['エリトリア', 'えりとりあ'] },
  { ne: 'EST', id: 'エストニア', names: ['エストニア', 'えすとにあ'] },
  { ne: 'SWZ', id: 'エスワティニ', names: ['エスワティニ', 'えすわてぃに', 'スワジランド'] },
  { ne: 'ETH', id: 'エチオピア', names: ['エチオピア', 'えちおぴあ'] },
  { ne: 'FJI', id: 'フィジー', names: ['フィジー', 'ふぃじー'] },
  { ne: 'FIN', id: 'フィンランド', names: ['フィンランド', 'ふぃんらんど'] },
  { ne: 'FRA', id: 'フランス', names: ['フランス', 'ふらんす'] },
  { ne: 'GAB', id: 'ガボン', names: ['ガボン', 'がぼん'] },
  { ne: 'GMB', id: 'ガンビア', names: ['ガンビア', 'がんびあ'] },
  { ne: 'GEO', id: 'ジョージア', names: ['ジョージア', 'じょーじあ', 'グルジア'] },
  { ne: 'DEU', id: 'ドイツ', names: ['ドイツ', 'どいつ'] },
  { ne: 'GHA', id: 'ガーナ', names: ['ガーナ', 'がーな'] },
  { ne: 'GRC', id: 'ギリシャ', names: ['ギリシャ', 'ぎりしゃ'] },
  { ne: 'GRD', id: 'グレナダ', names: ['グレナダ', 'ぐれなだ'] },
  { ne: 'GTM', id: 'グアテマラ', names: ['グアテマラ', 'ぐあてまら'] },
  { ne: 'GIN', id: 'ギニア', names: ['ギニア', 'ぎにあ'] },
  { ne: 'GNB', id: 'ギニアビサウ', names: ['ギニアビサウ', 'ぎにあびさう'] },
  { ne: 'GUY', id: 'ガイアナ', names: ['ガイアナ', 'がいあな'] },
  { ne: 'HTI', id: 'ハイチ', names: ['ハイチ', 'はいち'] },
  { ne: 'HND', id: 'ホンジュラス', names: ['ホンジュラス', 'ほんじゅらす'] },
  { ne: 'HUN', id: 'ハンガリー', names: ['ハンガリー', 'はんがりー'] },
  { ne: 'ISL', id: 'アイスランド', names: ['アイスランド', 'あいすらんど'] },
  { ne: 'IND', id: 'インド', names: ['インド', 'いんど'] },
  { ne: 'IDN', id: 'インドネシア', names: ['インドネシア', 'いんどねしあ'] },
  { ne: 'IRN', id: 'イラン', names: ['イラン', 'いらん'] },
  { ne: 'IRQ', id: 'イラク', names: ['イラク', 'いらく'] },
  { ne: 'IRL', id: 'アイルランド', names: ['アイルランド', 'あいるらんど'] },
  { ne: 'ISR', id: 'イスラエル', names: ['イスラエル', 'いすらえる'] },
  { ne: 'ITA', id: 'イタリア', names: ['イタリア', 'いたりあ'] },
  { ne: 'JAM', id: 'ジャマイカ', names: ['ジャマイカ', 'じゃまいか'] },
  { ne: 'JPN', id: '日本', names: ['日本', 'にほん', 'にっぽん', '日本国'] },
  { ne: 'JOR', id: 'ヨルダン', names: ['ヨルダン', 'よるだん'] },
  { ne: 'KAZ', id: 'カザフスタン', names: ['カザフスタン', 'かざふすたん'] },
  { ne: 'KEN', id: 'ケニア', names: ['ケニア', 'けにあ'] },
  { ne: 'KIR', id: 'キリバス', names: ['キリバス', 'きりばす'] },
  { ne: 'PRK', id: '北朝鮮', names: ['北朝鮮', 'きたちょうせん', 'きたちようせん', '朝鮮民主主義人民共和国'] },
  { ne: 'KOR', id: '韓国', names: ['韓国', 'かんこく', '大韓民国'] },
  { ne: 'KWT', id: 'クウェート', names: ['クウェート', 'くうぇーと'] },
  { ne: 'COK', id: 'クック諸島', names: ['クック諸島', 'くっくしょとう', 'クック'] },
  { ne: 'KGZ', id: 'キルギス', names: ['キルギス', 'きるぎす'] },
  { ne: 'LAO', id: 'ラオス', names: ['ラオス', 'らおす'] },
  { ne: 'LVA', id: 'ラトビア', names: ['ラトビア', 'らとびあ'] },
  { ne: 'LBN', id: 'レバノン', names: ['レバノン', 'ればのん'] },
  { ne: 'LSO', id: 'レソト', names: ['レソト', 'れそと'] },
  { ne: 'LBR', id: 'リベリア', names: ['リベリア', 'りべりあ'] },
  { ne: 'LBY', id: 'リビア', names: ['リビア', 'りびあ'] },
  { ne: 'LIE', id: 'リヒテンシュタイン', names: ['リヒテンシュタイン', 'りひてんしゅたいん'] },
  { ne: 'LTU', id: 'リトアニア', names: ['リトアニア', 'りとあにあ'] },
  { ne: 'LUX', id: 'ルクセンブルク', names: ['ルクセンブルク', 'るくせんぶるく'] },
  { ne: 'MDG', id: 'マダガスカル', names: ['マダガスカル', 'まだがすかる'] },
  { ne: 'MWI', id: 'マラウイ', names: ['マラウイ', 'まらうい'] },
  { ne: 'MYS', id: 'マレーシア', names: ['マレーシア', 'まれーしあ'] },
  { ne: 'MDV', id: 'モルディブ', names: ['モルディブ', 'もるでぃぶ'] },
  { ne: 'MLI', id: 'マリ', names: ['マリ', 'まり'] },
  { ne: 'MLT', id: 'マルタ', names: ['マルタ', 'まるた'] },
  { ne: 'MHL', id: 'マーシャル諸島', names: ['マーシャル諸島', 'まーしゃるしょとう', 'マーシャル'] },
  { ne: 'MRT', id: 'モーリタニア', names: ['モーリタニア', 'もーりたにあ'] },
  { ne: 'MUS', id: 'モーリシャス', names: ['モーリシャス', 'もーりしゃす'] },
  { ne: 'MEX', id: 'メキシコ', names: ['メキシコ', 'めきしこ'] },
  { ne: 'FSM', id: 'ミクロネシア連邦', names: ['ミクロネシア連邦', 'みくろねしあれんぽう', 'ミクロネシア'] },
  { ne: 'MDA', id: 'モルドバ', names: ['モルドバ', 'もるどば'] },
  { ne: 'MCO', id: 'モナコ', names: ['モナコ', 'もなこ'] },
  { ne: 'MNG', id: 'モンゴル', names: ['モンゴル', 'もんごる'] },
  { ne: 'MNE', id: 'モンテネグロ', names: ['モンテネグロ', 'もんてねぐろ'] },
  { ne: 'MAR', id: 'モロッコ', names: ['モロッコ', 'もろっこ'] },
  { ne: 'MOZ', id: 'モザンビーク', names: ['モザンビーク', 'もざんびーく'] },
  { ne: 'MMR', id: 'ミャンマー', names: ['ミャンマー', 'みゃんまー', 'ビルマ'] },
  { ne: 'NAM', id: 'ナミビア', names: ['ナミビア', 'なみびあ'] },
  { ne: 'NRU', id: 'ナウル', names: ['ナウル', 'なうる'] },
  { ne: 'NPL', id: 'ネパール', names: ['ネパール', 'ねぱーる'] },
  { ne: 'NLD', id: 'オランダ', names: ['オランダ', 'おらんだ'] },
  { ne: 'NZL', id: 'ニュージーランド', names: ['ニュージーランド', 'にゅーじーらんど'] },
  { ne: 'NIU', id: 'ニウエ', names: ['ニウエ', 'にうえ'] },
  { ne: 'NIC', id: 'ニカラグア', names: ['ニカラグア', 'にからぐあ'] },
  { ne: 'NER', id: 'ニジェール', names: ['ニジェール', 'にじぇーる'] },
  { ne: 'NGA', id: 'ナイジェリア', names: ['ナイジェリア', 'ないじぇりあ'] },
  { ne: 'MKD', id: '北マケドニア', names: ['北マケドニア', 'きたまけどにあ', 'マケドニア'] },
  { ne: 'NOR', id: 'ノルウェー', names: ['ノルウェー', 'のるうぇー'] },
  { ne: 'OMN', id: 'オマーン', names: ['オマーン', 'おまーん'] },
  { ne: 'PAK', id: 'パキスタン', names: ['パキスタン', 'ぱきすたん'] },
  { ne: 'PLW', id: 'パラオ', names: ['パラオ', 'ぱらお'] },
  { ne: 'PAN', id: 'パナマ', names: ['パナマ', 'ぱなま'] },
  { ne: 'PNG', id: 'パプアニューギニア', names: ['パプアニューギニア', 'ぱぷあにゅーぎにあ'] },
  { ne: 'PRY', id: 'パラグアイ', names: ['パラグアイ', 'ぱらぐあい'] },
  { ne: 'PER', id: 'ペルー', names: ['ペルー', 'ぺるー'] },
  { ne: 'PHL', id: 'フィリピン', names: ['フィリピン', 'ふぃりぴん'] },
  { ne: 'POL', id: 'ポーランド', names: ['ポーランド', 'ぽーらんど'] },
  { ne: 'PRT', id: 'ポルトガル', names: ['ポルトガル', 'ぽるとがる'] },
  { ne: 'QAT', id: 'カタール', names: ['カタール', 'かたーる'] },
  { ne: 'ROU', id: 'ルーマニア', names: ['ルーマニア', 'るーまにあ'] },
  { ne: 'RUS', id: 'ロシア', names: ['ロシア', 'ろしあ', 'ロシア連邦'] },
  { ne: 'RWA', id: 'ルワンダ', names: ['ルワンダ', 'るわんだ'] },
  { ne: 'KNA', id: 'セントクリストファー・ネイビス', names: ['セントクリストファー・ネイビス', 'せんとくりすとふぁーねいびす', 'セントクリストファーネイビス', 'セントキッツ・ネイビス'] },
  { ne: 'LCA', id: 'セントルシア', names: ['セントルシア', 'せんとるしあ'] },
  { ne: 'VCT', id: 'セントビンセント及びグレナディーン諸島', names: ['セントビンセント及びグレナディーン諸島', 'せんとびんせんとおよびぐれなでぃーんしょとう', 'セントビンセント', 'せんとびんせんと', 'セントビンセントおよびグレナディーン諸島'] },
  { ne: 'WSM', id: 'サモア', names: ['サモア', 'さもあ'] },
  { ne: 'SMR', id: 'サンマリノ', names: ['サンマリノ', 'さんまりの'] },
  { ne: 'STP', id: 'サントメ・プリンシペ', names: ['サントメ・プリンシペ', 'さんとめぷりんしぺ', 'サントメプリンシペ'] },
  { ne: 'SAU', id: 'サウジアラビア', names: ['サウジアラビア', 'さうじあらびあ'] },
  { ne: 'SEN', id: 'セネガル', names: ['セネガル', 'せねがる'] },
  { ne: 'SRB', id: 'セルビア', names: ['セルビア', 'せるびあ'] },
  { ne: 'SYC', id: 'セーシェル', names: ['セーシェル', 'せーしぇる'] },
  { ne: 'SLE', id: 'シエラレオネ', names: ['シエラレオネ', 'しえられおね'] },
  { ne: 'SGP', id: 'シンガポール', names: ['シンガポール', 'しんがぽーる'] },
  { ne: 'SVK', id: 'スロバキア', names: ['スロバキア', 'すろばきあ'] },
  { ne: 'SVN', id: 'スロベニア', names: ['スロベニア', 'すろべにあ'] },
  { ne: 'SLB', id: 'ソロモン諸島', names: ['ソロモン諸島', 'そろもんしょとう', 'ソロモン'] },
  { ne: 'SOM', id: 'ソマリア', names: ['ソマリア', 'そまりあ'] },
  { ne: 'ZAF', id: '南アフリカ', names: ['南アフリカ', 'みなみあふりか', '南アフリカ共和国'] },
  { ne: 'SDS', id: '南スーダン', names: ['南スーダン', 'みなみすーだん'] },
  { ne: 'ESP', id: 'スペイン', names: ['スペイン', 'すぺいん'] },
  { ne: 'LKA', id: 'スリランカ', names: ['スリランカ', 'すりらんか'] },
  { ne: 'SDN', id: 'スーダン', names: ['スーダン', 'すーだん'] },
  { ne: 'SUR', id: 'スリナム', names: ['スリナム', 'すりなむ'] },
  { ne: 'SWE', id: 'スウェーデン', names: ['スウェーデン', 'すうぇーでん'] },
  { ne: 'CHE', id: 'スイス', names: ['スイス', 'すいす'] },
  { ne: 'SYR', id: 'シリア', names: ['シリア', 'しりあ'] },
  { ne: 'TJK', id: 'タジキスタン', names: ['タジキスタン', 'たじきすたん'] },
  { ne: 'TZA', id: 'タンザニア', names: ['タンザニア', 'たんざにあ'] },
  { ne: 'THA', id: 'タイ', names: ['タイ', 'たい'] },
  { ne: 'TLS', id: '東ティモール', names: ['東ティモール', 'ひがしてぃもーる', 'ティモールレステ'] },
  { ne: 'TGO', id: 'トーゴ', names: ['トーゴ', 'とーご'] },
  { ne: 'TON', id: 'トンガ', names: ['トンガ', 'とんが'] },
  { ne: 'TTO', id: 'トリニダード・トバゴ', names: ['トリニダード・トバゴ', 'とりにだーどとばご', 'トリニダードトバゴ'] },
  { ne: 'TUN', id: 'チュニジア', names: ['チュニジア', 'ちゅにじあ'] },
  { ne: 'TUR', id: 'トルコ', names: ['トルコ', 'とるこ'] },
  { ne: 'TKM', id: 'トルクメニスタン', names: ['トルクメニスタン', 'とるくめにすたん'] },
  { ne: 'TUV', id: 'ツバル', names: ['ツバル', 'つばる'] },
  { ne: 'UGA', id: 'ウガンダ', names: ['ウガンダ', 'うがんだ'] },
  { ne: 'UKR', id: 'ウクライナ', names: ['ウクライナ', 'うくらいな'] },
  { ne: 'ARE', id: 'アラブ首長国連邦', names: ['アラブ首長国連邦', 'あらぶしゅちょうこくれんぽう', 'アラブ首長国', 'あらぶしゅちょうこく'] },
  { ne: 'GBR', id: 'イギリス', names: ['イギリス', 'いぎりす', '英国', '連合王国'] },
  { ne: 'USA', id: 'アメリカ合衆国', names: ['アメリカ合衆国', 'あめりかがっしゅうこく', 'アメリカ', 'あめりか', '米国'] },
  { ne: 'URY', id: 'ウルグアイ', names: ['ウルグアイ', 'うるぐあい'] },
  { ne: 'UZB', id: 'ウズベキスタン', names: ['ウズベキスタン', 'うずべきすたん'] },
  { ne: 'VUT', id: 'バヌアツ', names: ['バヌアツ', 'ばぬあつ'] },
  { ne: 'VEN', id: 'ベネズエラ', names: ['ベネズエラ', 'べねずえら'] },
  { ne: 'VNM', id: 'ベトナム', names: ['ベトナム', 'べとなむ'] },
  { ne: 'YEM', id: 'イエメン', names: ['イエメン', 'いえめん'] },
  { ne: 'ZMB', id: 'ザンビア', names: ['ザンビア', 'ざんびあ'] },
  { ne: 'ZWE', id: 'ジンバブエ', names: ['ジンバブエ', 'じんばぶえ'] },
];

const SMALL_KANA = {
  ぁ: 'あ', ぃ: 'い', ぅ: 'う', ぇ: 'え', ぉ: 'お',
  っ: 'つ', ゃ: 'や', ゅ: 'ゆ', ょ: 'よ', ゎ: 'わ',
};

function expandSmallKana(value) {
  return value.replace(/[ぁぃぅぇぉっゃゅょゎ]/g, (ch) => SMALL_KANA[ch]);
}

function isHiragana(value) {
  return /^[ぁ-ゖー]+$/.test(value);
}

function isKatakanaName(value) {
  return /^[\u30a0-\u30ffー・]+$/.test(value);
}

function kataToHira(value) {
  return value.replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function variantsOf(name) {
  const variants = [name];
  if (name.includes('・')) variants.push(name.replaceAll('・', ''));
  if (name.includes('および')) variants.push(name.replaceAll('および', '及び'));
  if (name.includes('及び')) variants.push(name.replaceAll('及び', 'および'));
  return variants;
}

function mergeNames(country) {
  const names = [];
  const seen = new Set();
  const push = (name, withVariants) => {
    const items = withVariants ? variantsOf(name) : [name];
    for (const item of items) {
      if (!item || seen.has(item)) continue;
      seen.add(item);
      names.push(item);
      if (!isHiragana(item)) continue;
      const expanded = expandSmallKana(item);
      if (expanded === item || seen.has(expanded)) continue;
      seen.add(expanded);
      names.push(expanded);
    }
  };

  for (const name of country.names) push(name, false);
  for (const name of WORLD_ALIASES[country.id] || []) push(name, true);
  for (const name of [...names]) {
    for (const variant of variantsOf(name)) {
      if (variant === name) continue;
      push(variant, false);
    }
  }
  for (const name of [...names]) {
    if (!isKatakanaName(name)) continue;
    push(kataToHira(name.replaceAll('・', '')), false);
  }
  return names;
}

export const WORLD_COUNTRIES = WORLD_COUNTRY_ROWS.map((country) => ({
  ...country,
  names: mergeNames(country),
}));
