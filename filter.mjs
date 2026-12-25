export function blocked(s){
 const a=s.normalize('NFKC').toLowerCase().replace(/ё/g,'е');
 const b=a.replace(/[aceopxykmtbh03@4]/g,c=>'асеорхукмтвно за ч'.replaceAll(' ','')['aceopxykmtbh03@4'.indexOf(c)]).replace(/[^а-яa-z0-9]/g,'').replace(/(.)\1+/g,'$1');
 return /[卐卍]|1488|heil|hitler|nazi|whitepower|siegheil|fuck|shit|bitch|suka|blya|huy|khuy|pizd|ebat/i.test(a.replace(/[^a-z0-9卐卍]/g,''))||/ху[ийяеюл]|хер|пизд|пезд|бля|блеа|еба|ебу|еби|ебл|ебн|ебт|ебы|ебс|ебет|ебан|ебал|ебуч|ебц|ебок|уеб|наеб|заеб|долбоеб|сука|суки|сучк|мудак|гандон|пид[оае]|шлюх|мраз|гитлер|фюрер|наци[зск]|нацист|фашис|зигха|зигхе|хайль|хаилг|рейх|свастик|белаявласть|смертьвсем|148|1488/.test(b)
}
