declare module '*/motion.js'
declare module '*/moment.js' {
  export default function run(host:Element,options:{duration:number},library:{reduced:()=>boolean, once:(node:Element,show:()=>void)=>{destroy:()=>void}}): {destroy?:()=>void}
}
