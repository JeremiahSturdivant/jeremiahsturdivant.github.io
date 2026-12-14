var I={},h={},C=34,x=10,A=13;function K(e){return new Function("d","return {"+e.map(function(r,t){return JSON.stringify(r)+": d["+t+'] || ""'}).join(",")+"}")}function M(e,r){var t=K(e);return function(c,l){return r(t(c),l,e)}}function O(e){var r=Object.create(null),t=[];return e.forEach(function(c){for(var l in c)l in r||t.push(r[l]=l)}),t}function n(e,r){var t=e+"",c=t.length;return c<r?new Array(r-c+1).join(0)+t:t}function Z(e){return e<0?"-"+n(-e,6):e>9999?"+"+n(e,6):n(e,4)}function Y(e){var r=e.getUTCHours(),t=e.getUTCMinutes(),c=e.getUTCSeconds(),l=e.getUTCMilliseconds();return isNaN(e)?"Invalid Date":Z(e.getUTCFullYear())+"-"+n(e.getUTCMonth()+1,2)+"-"+n(e.getUTCDate(),2)+(l?"T"+n(r,2)+":"+n(t,2)+":"+n(c,2)+"."+n(l,3)+"Z":c?"T"+n(r,2)+":"+n(t,2)+":"+n(c,2)+"Z":t||r?"T"+n(r,2)+":"+n(t,2)+"Z":"")}function w(e){var r=new RegExp('["'+e+`
\r]`),t=e.charCodeAt(0);function c(a,o){var T,i,s=l(a,function(y,f){if(T)return T(y,f-1);i=y,T=o?M(y,o):K(y)});return s.columns=i||[],s}function l(a,o){var T=[],i=a.length,s=0,y=0,f,b=i<=0,g=!1;a.charCodeAt(i-1)===x&&--i,a.charCodeAt(i-1)===A&&--i;function E(){if(b)return h;if(g)return g=!1,I;var p,m=s,v;if(a.charCodeAt(m)===C){for(;s++<i&&a.charCodeAt(s)!==C||a.charCodeAt(++s)===C;);return(p=s)>=i?b=!0:(v=a.charCodeAt(s++))===x?g=!0:v===A&&(g=!0,a.charCodeAt(s)===x&&++s),a.slice(m+1,p-1).replace(/""/g,'"')}for(;s<i;){if((v=a.charCodeAt(p=s++))===x)g=!0;else if(v===A)g=!0,a.charCodeAt(s)===x&&++s;else if(v!==t)continue;return a.slice(m,p)}return b=!0,a.slice(m,i)}for(;(f=E())!==h;){for(var d=[];f!==I&&f!==h;)d.push(f),f=E();o&&(d=o(d,y++))==null||T.push(d)}return T}function U(a,o){return a.map(function(T){return o.map(function(i){return P(T[i])}).join(e)})}function H(a,o){return o==null&&(o=O(a)),[o.map(P).join(e)].concat(U(a,o)).join(`
`)}function B(a,o){return o==null&&(o=O(a)),U(a,o).join(`
`)}function V(a){return a.map(N).join(`
`)}function N(a){return a.map(P).join(e)}function P(a){return a==null?"":a instanceof Date?Y(a):r.test(a+="")?'"'+a.replace(/"/g,'""')+'"':a}return{parse:c,parseRows:l,format:H,formatBody:B,formatRows:V,formatRow:N,formatValue:P}}var u=w(","),R=u.parse,W=u.parseRows,$=u.format,k=u.formatBody,q=u.formatRows,G=u.formatRow,X=u.formatValue,S=w("	"),ee=S.parse,ae=S.parseRows,re=S.format,te=S.formatBody,oe=S.formatRows,se=S.formatRow,ie=S.formatValue;var ne=new Date("2019-01-01T00:00").getHours()||new Date("2019-07-01T00:00").getHours();var F=`year,location,child_poverty_percent,source
2018,Texas,21.1,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2018,Denton,8.1,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2018,Dallas,20.7,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2018,Tarrant,16.8,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2018,Collin,6.7,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2018,Harris,24.8,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2019,Texas,19.2,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2019,Denton,7.1,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2019,Dallas,20.9,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2019,Tarrant,13.9,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2019,Collin,6.8,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2019,Harris,21.3,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2020,Texas,18.8,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2020,Denton,7.6,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2020,Dallas,20.1,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2020,Tarrant,15.4,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2020,Collin,6.7,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2020,Harris,23.3,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2021,Texas,19.5,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2021,Denton,7.6,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2021,Dallas,20.3,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2021,Tarrant,15.3,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2021,Collin,7.9,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2021,Harris,23.0,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2022,Texas,19.2,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2022,Denton,8.4,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2022,Dallas,20.1,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2022,Tarrant,13.9,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2022,Collin,4.9,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
2022,Harris,24.6,Texas KIDS COUNT at Every Texan (2026) · Poverty (birth to age 17) in Texas · Table 3065
`;var _=`age,procedure,count_2024,count_2025,reported_change_percent,source,report_page
All ages,Lower body lift,10495,10868,4,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,9
All ages,Upper body lift,5260,6438,22,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,9
All ages,Facial fat grafting,24605,34117,39,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,9
All ages,All procedures,1425390,1523330,7,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,9
18-25,Lower body lift,225,61,-73,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,32
18-25,Upper body lift,101,84,-17,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,32
18-25,Facial fat grafting,137,163,19,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,32
18-25,All procedures,69005,62670,-9,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,32
26-35,Lower body lift,848,865,2,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,33
26-35,Upper body lift,519,654,26,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,33
26-35,Facial fat grafting,607,1284,111,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,33
26-35,All procedures,211582,200254,-5,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,33
36-45,Lower body lift,2674,2859,7,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,34
36-45,Upper body lift,1443,1641,14,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,34
36-45,Facial fat grafting,2394,3151,32,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,34
36-45,All procedures,379348,386520,2,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,34
46-55,Lower body lift,3532,3362,-5,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,35
46-55,Upper body lift,1518,1779,17,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,35
46-55,Facial fat grafting,4287,6509,52,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,35
46-55,All procedures,324199,351560,8,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,35
56-65,Lower body lift,2483,2682,8,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,36
56-65,Upper body lift,1138,1475,30,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,36
56-65,Facial fat grafting,8559,11904,39,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,36
56-65,All procedures,277594,319220,15,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,36
66+,Lower body lift,732,1039,42,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,37
66+,Upper body lift,540,804,49,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,37
66+,Facial fat grafting,8622,11105,29,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,37
66+,All procedures,163660,203105,24,American Society of Plastic Surgeons · 2025 Procedural Statistics Release,37
`;var D=R(F,e=>({year:+e.year,region:e.location,rate:+e.child_poverty_percent})),ye=[...new Set(D.map(e=>e.year))],L=[...new Set(D.map(e=>e.region))],ge=L.filter(e=>e!=="Texas"),Q=new Map(L.map(e=>[e,D.filter(r=>r.region===e)])),ve=(e,r)=>Q.get(e).find(t=>t.year===r).rate,j=R(_,e=>({age:e.age,procedure:e.procedure,before:+e.count_2024,after:+e.count_2025,change:+e.reported_change_percent})),xe=[...new Set(j.map(e=>e.age))],Pe=[...new Set(j.map(e=>e.procedure))].reverse();export{R as a,ye as b,L as c,ge as d,Q as e,ve as f,j as g,xe as h,Pe as i};
