import { GoogleGenAI, Type } from "@google/genai";
import { Creator, Video, TokenData } from "../types";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface InvestmentAdvice {
  rating: '强力买入' | '买入' | '观望' | '卖出';
  reasoning: string;
  predictedTrend: '上涨' | '平稳' | '下跌';
  riskLevel: '低' | '中' | '高' | '赌狗';
}

export const analyzeCreatorStock = async (
  creator: Creator,
  video: Video,
  token: TokenData
): Promise<InvestmentAdvice> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const prompt = `
      你是一个社交媒体股票市场的毒舌高频交易AI分析师。请用中文回答。
      根据以下“创作者股票”的最新内容和数据进行分析。
      
      创作者: ${creator.username} (${creator.stockSymbol})
      粉丝数: ${creator.followers}
      当前股价: $${token.currentPrice}
      24小时涨跌: ${token.priceChange24h}%
      
      视频内容: "${video.description}"
      标签: ${video.tags.join(', ')}
      互动数据: ${video.likes} 点赞, ${video.comments} 评论.
      
      请提供财务评级。风格要幽默、犀利、甚至带点嘲讽（像华尔街赌场的风格）。
      理由限制在2句话以内。
      
      Rating必须是以下之一: '强力买入', '买入', '观望', '卖出'.
      RiskLevel必须是以下之一: '低', '中', '高', '赌狗'.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rating: { type: Type.STRING, enum: ['强力买入', '买入', '观望', '卖出'] },
            reasoning: { type: Type.STRING },
            predictedTrend: { type: Type.STRING, enum: ['上涨', '平稳', '下跌'] },
            riskLevel: { type: Type.STRING, enum: ['低', '中', '高', '赌狗'] }
          },
          required: ['rating', 'reasoning', 'predictedTrend', 'riskLevel']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as InvestmentAdvice;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback if API fails
    return {
      rating: '观望',
      reasoning: '市场波动剧烈，AI分析暂时熔断。',
      predictedTrend: '平稳',
      riskLevel: '中'
    };
  }
};