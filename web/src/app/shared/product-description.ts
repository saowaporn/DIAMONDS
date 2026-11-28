export interface ProductSpecification { label:string; value:string; }
export function productDescription(html:string, document:Document):{rows:ProductSpecification[];html:string} {
  const rows:ProductSpecification[]=[];
  const remaining:string[]=[];
  for(const part of html.split(/<br\s*\/?\s*>|<\/(?:p|li|div|h[1-6])>/i)) {
    const fragment=document.createElement('div');
    fragment.innerHTML=part;
    const text=(fragment.textContent??'').replace(/^[\s•·\-]+/,'').trim();
    const pair=text.match(/^([^:：]{1,70})[:：]\s*(.+)$/s);
    if(pair)rows.push({label:pair[1].trim(),value:pair[2].trim()});
    else if(text || fragment.querySelector('img,video,iframe'))remaining.push(fragment.innerHTML);
  }
  return {rows,html:remaining.join('')};
}
