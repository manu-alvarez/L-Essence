// Historical providers are retired here. Public AI is accessed from explicit opt-in via the current public assistant.
export async function POST(){return new Response(JSON.stringify({error:'Usa la consulta opcional verificada en la ficha.'}),{status:503,headers:{'Content-Type':'application/json'}});}
