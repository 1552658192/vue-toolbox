// 工具自动注册系统
class ToolRegistry {
    static tools = new Map();
    static categories = new Set(['all']);

    // 自动注册工具
    static registerTool(toolConfig, component) {
        if (!toolConfig.id || !toolConfig.name) {
            console.error('工具注册失败: 缺少必要的id或name字段', toolConfig);
            return false;
        }

        if (this.tools.has(toolConfig.id)) {
            console.warn(`工具ID冲突: ${toolConfig.id}，跳过注册`);
            return false;
        }

        // 设置默认值
        const fullConfig = {
            id: toolConfig.id,
            name: toolConfig.name,
            description: toolConfig.description || '暂无描述',
            category: toolConfig.category || '未分类',
            icon: toolConfig.icon || '🔧',
            version: toolConfig.version || '1.0.0',
            author: toolConfig.author || '未知作者',
            tags: toolConfig.tags || [],
            component: component,
            registerTime: new Date().toISOString()
        };

        this.tools.set(fullConfig.id, fullConfig);
        this.categories.add(fullConfig.category);
        
        console.log(`✅ 工具注册成功: ${fullConfig.name} (${fullConfig.id})`);
        return true;
    }

    // 获取所有工具
    static getTools() {
        return Array.from(this.tools.values());
    }

    // 根据ID获取工具
    static getToolById(id) {
        return this.tools.get(id);
    }

    // 根据分类获取工具
    static getToolsByCategory(category) {
        if (category === 'all') return this.getTools();
        return this.getTools().filter(tool => tool.category === category);
    }

    // 获取所有分类
    static getCategories() {
        return Array.from(this.categories);
    }

    // 搜索工具
    static searchTools(query) {
        if (!query) return this.getTools();
        
        const lowerQuery = query.toLowerCase();
        return this.getTools().filter(tool =>
            tool.name.toLowerCase().includes(lowerQuery) ||
            tool.description.toLowerCase().includes(lowerQuery) ||
            tool.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
            tool.category.toLowerCase().includes(lowerQuery)
        );
    }

    // 清空注册表（用于开发时重载）
    static clear() {
        this.tools.clear();
        this.categories.clear();
        this.categories.add('all');
    }
}

// 自动扫描并注册工具
export async function autoRegisterTools(app) {
    console.log('🔄 开始自动扫描工具...');
    
    // 使用 glob 导入所有工具组件
    const toolModules = import.meta.glob('./components/*/index.js', { eager: true });
    
    console.log('📂 找到的工具模块:', Object.keys(toolModules));
    
    let registeredCount = 0;
    
    for (const [path, module] of Object.entries(toolModules)) {
        try {
            console.log(`🔍 处理模块: ${path}`, module);
            
            const toolComponent = module.default || module;
            const toolConfig = module.toolConfig;
            const folderName = path.split('/')[2]; // 从路径提取文件夹名
            
            console.log(`📋 工具配置 (${folderName}):`, toolConfig);
            
            if (!toolConfig) {
                console.warn(`⚠️  ${folderName} 缺少工具配置，跳过注册`);
                continue;
            }
            
            // 设置默认ID（使用文件夹名）
            if (!toolConfig.id) {
                toolConfig.id = folderName;
            }
            
            // 注册工具
            if (ToolRegistry.registerTool(toolConfig, toolComponent)) {
                // 全局注册组件（可选）
                if (app && toolComponent.name) {
                    app.component(toolComponent.name || `Tool${folderName}`, toolComponent);
                }
                registeredCount++;
            }
            
        } catch (error) {
            console.error(`❌ 加载工具 ${path} 失败:`, error);
        }
    }
    
    console.log(`✅ 工具扫描完成，共注册 ${registeredCount} 个工具`);
    console.log('📊 当前注册的工具:', ToolRegistry.getTools());
    return registeredCount;
}

// 导出工具注册表
export { ToolRegistry };

// 兼容性导出
export const getTools = () => ToolRegistry.getTools();
export const getToolById = (id) => ToolRegistry.getToolById(id);
export const getToolsByCategory = (category) => ToolRegistry.getToolsByCategory(category);
export const searchTools = (query) => ToolRegistry.searchTools(query);
export const getCategories = () => ToolRegistry.getCategories();
