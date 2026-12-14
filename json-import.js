function validateImport(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('O arquivo deve conter um objeto JSON.');
  const text=(value,label,max,required=true)=>{if(value==null&&!required)return null;if(typeof value!=='string'||(required&&!value.trim())||Array.from(value).length>max)throw new Error(`${label} deve ser um texto ${required?'não vazio ':''}com até ${max} caracteres.`);if(Buffer.byteLength(value,'utf8')>65535)throw new Error(`${label} é grande demais para o banco.`);return value;};
  const titulo=text(data.titulo,'Título',255);
  if(!Array.isArray(data.questoes)||!data.questoes.length)throw new Error('O arquivo precisa conter ao menos uma questão na lista questoes.');
  if(data.totalQuestoes!=null && data.totalQuestoes!==data.questoes.length)throw new Error('totalQuestoes não corresponde à quantidade de questões.');
  const ids=new Set(); let correct=0,wrong=0;
  const questoes=data.questoes.map((q,i)=>{
    const label=`Questão ${i+1}`;
    if(!q||!Number.isSafeInteger(q.id)||q.id<1||q.id>4294967295||ids.has(q.id))throw new Error(`${label}: o id deve ser um número positivo único.`);ids.add(q.id);
    const enunciado=text(q.enunciado,`${label}: enunciado`,65535), nivel=text(q.nivel,`${label}: nível`,100,false), categoria=text(q.categoria,`${label}: categoria`,150,false), explicacao=text(q.explicacao,`${label}: explicação`,65535,false);
    if(!Array.isArray(q.alternativas)||q.alternativas.length!==3)throw new Error(`${label}: informe exatamente três alternativas.`);
    const codes=new Set();const alternativas=q.alternativas.map((a,j)=>{if(!a||typeof a.id!=='string'||!['A','B','C'].includes(a.id)||codes.has(a.id))throw new Error(`${label}: use os códigos A, B e C, sem repetição.`);codes.add(a.id);return {id:a.id,texto:text(a.texto,`${label}: texto da alternativa ${j+1}`,65535),explicacao:text(a.explicacao,`${label}: explicação da alternativa`,65535,false)};});
    if(!codes.has(q.gabarito))throw new Error(`${label}: gabarito não corresponde a uma alternativa.`);
    const resposta=q.minhaResposta==null||q.minhaResposta===''?null:q.minhaResposta;
    if(resposta!==null&&!codes.has(resposta))throw new Error(`${label}: minhaResposta não corresponde a uma alternativa.`);
    if(resposta!==null){if(resposta===q.gabarito)correct++;else wrong++;}
    return {id:q.id,enunciado,nivel,categoria,explicacao,alternativas,gabarito:q.gabarito,minhaResposta:resposta};
  });
  return {titulo,questoes,correct,wrong};
}
module.exports={validateImport};
