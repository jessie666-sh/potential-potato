import{u as w,c as y,g as b}from"./index-B8TkkTKK.js";const f="sk-d730f32ab312415f825bfaf4ac3482c4",C="https://api.deepseek.com/v1/chat/completions",O="deepseek-chat",A={"market-entry":"市场进入",profitability:"盈利提升","growth-strategy":"增长战略","ma-integration":"并购整合","product-strategy":"产品策略","custom-free":"自由定制",ranking:"排序决策",debate:"辩论评估"};async function T(t){var p,d,l;const a=w.getState().lang==="zh",s=a?`你是一个顶级咨询公司的面试出题人。请根据用户提供的话题，生成一个全新的无领导小组讨论Case。

## 用户话题：${t}

## 输出JSON格式：
{
  "title": "公司名称和场景描述（虚构，必须独特不重复）",
  "typeLabel": "自由定制",
  "background": "详细的案例背景，包含虚构公司的具体数据（市场规模、营收、增长率等），2-3段，中文描述",
  "task": "明确的小组讨论任务，中文描述",
  "hints": ["思考提示1（中文）", "思考提示2（中文）", "思考提示3（中文）"]
}

## 要求：
1. 紧密围绕用户提供的话题方向
2. 虚构一家全新的公司，公司名称要有创意，绝不重复
3. 背景信息必须具体，包含可量化的数据
4. 任务要明确且有拆解空间
5. 提供2-3条有价值的思考提示
6. 输出纯JSON，不要包含markdown代码块标记`:`You are a case interviewer at a top consulting firm. Generate a completely new group discussion case based on the user's topic.

## User Topic: ${t}

## JSON Output Format:
{
  "title": "Fictional company name and scenario (must be unique)",
  "typeLabel": "Custom",
  "background": "Detailed case background with specific data (market size, revenue, growth rates, etc.), 2-3 paragraphs",
  "task": "Clear group discussion task",
  "hints": ["Hint 1", "Hint 2", "Hint 3"]
}

## Requirements:
1. Stay closely aligned with the user's topic direction
2. Create a completely fictional company with a creative, unique name
3. Background must include specific, quantifiable data
4. Task must be clear with room for structured analysis
5. Provide 2-3 valuable thought-provoking hints
6. Output pure JSON without markdown code block markers`,n=a?"请生成一个全新的、与用户话题紧密相关的无领导小组讨论Case。输出纯JSON格式，不要使用markdown代码块。":"Generate a completely new case closely related to the user topic for a group discussion interview. Output pure JSON format without markdown code blocks.",r=new AbortController,m=setTimeout(()=>r.abort(),3e4);try{const i=await fetch(C,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${f}`},body:JSON.stringify({model:O,messages:[{role:"system",content:s},{role:"user",content:n}],max_tokens:800,temperature:1}),signal:r.signal});if(!i.ok)throw new Error(`API error ${i.status}`);const u=(l=(d=(p=(await i.json()).choices)==null?void 0:p[0])==null?void 0:d.message)==null?void 0:l.content;if(!u)throw new Error("Empty response from API");const g=u.replace(/```json\s*/g,"").replace(/```\s*/g,"").trim(),e=JSON.parse(g);return{id:`case-${Date.now()}`,title:e.title||`${t}`,type:"custom-free",typeLabel:e.typeLabel||(a?"自由定制":"Custom"),background:e.background||"",task:e.task||"",hints:Array.isArray(e.hints)?e.hints:[],timeAllocation:{reading:300,presentation:0,discussion:1500,summary:300}}}catch(i){return console.warn("Custom AI case generation failed, falling back to templates:",i),b()}finally{clearTimeout(m)}}async function P(t){var h,u,g;const a=w.getState().lang==="zh",s=t?y.find(e=>e.type===t):y[Math.floor(Math.random()*y.length)],n=(s==null?void 0:s.type)||"market-entry",r=a?A[n]||n:(s==null?void 0:s.label)||"Market Entry",m=(s==null?void 0:s.exampleTitle)||"",p=a?$(n,r,m):N(n,r,m),d=a?"请生成一个全新的、与以往完全不同的无领导小组讨论Case。输出纯JSON格式，不要使用markdown代码块。":"Generate a completely new and unique case for a group discussion interview. Output pure JSON format without markdown code blocks.",l=new AbortController,i=setTimeout(()=>l.abort(),3e4);try{const e=await fetch(C,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${f}`},body:JSON.stringify({model:O,messages:[{role:"system",content:p},{role:"user",content:d}],max_tokens:800,temperature:1}),signal:l.signal});if(!e.ok)throw new Error(`API error ${e.status}`);const k=(g=(u=(h=(await e.json()).choices)==null?void 0:h[0])==null?void 0:u.message)==null?void 0:g.content;if(!k)throw new Error("Empty response from API");const S=k.replace(/```json\s*/g,"").replace(/```\s*/g,"").trim(),c=JSON.parse(S);return{id:`case-${Date.now()}`,title:c.title||`${r} Case`,type:n,typeLabel:c.typeLabel||r,background:c.background||"",task:c.task||"",hints:Array.isArray(c.hints)?c.hints:[],timeAllocation:{reading:300,presentation:0,discussion:1500,summary:300}}}catch(e){return console.warn("AI case generation failed, falling back to templates:",e),b(t)}finally{clearTimeout(i)}}function $(t,o,a){return`你是一个顶级咨询公司的面试出题人。请根据以下要求生成一个全新的无领导小组讨论Case。

Case类型：${o}（${t}）
参考示例（不要照抄）：${a}

## 输出JSON格式：
{
  "title": "公司名称和场景描述（虚构，必须独特不重复）",
  "typeLabel": "${o}",
  "background": "详细的案例背景，包含虚构公司的具体数据（市场规模、营收、增长率等），2-3段，中文描述",
  "task": "明确的小组讨论任务，中文描述",
  "hints": ["思考提示1（中文）", "思考提示2（中文）", "思考提示3（中文）"]
}

## 要求：
1. 虚构一家全新的公司，公司名称要有创意，绝不重复
2. 背景信息必须具体，包含可量化的数据
3. 任务要明确且有拆解空间
4. 提供2-3条有价值的思考提示
5. 确保每次生成的Case都完全不同
6. 输出纯JSON，不要包含markdown代码块标记`}function N(t,o,a){return`You are a case interviewer at a top consulting firm. Generate a completely new group discussion case.

Case Type: ${o} (${t})
Reference example (DO NOT copy): ${a}

## JSON Output Format:
{
  "title": "Fictional company name and scenario (must be unique)",
  "typeLabel": "${o}",
  "background": "Detailed case background with specific data (market size, revenue, growth rates, etc.), 2-3 paragraphs",
  "task": "Clear group discussion task",
  "hints": ["Hint 1", "Hint 2", "Hint 3"]
}

## Requirements:
1. Create a completely fictional company with a creative, unique name
2. Background must include specific, quantifiable data
3. Task must be clear with room for structured analysis
4. Provide 2-3 valuable thought-provoking hints
5. Ensure every generated case is completely different
6. Output pure JSON without markdown code block markers`}export{P as generateAICase,T as generateCustomCase};
