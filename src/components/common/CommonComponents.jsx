// ============================================
// COMMON UI COMPONENTS
// Reusable components used throughout the app
// ============================================

/**
 * For something clickable that isn't a <button>: lets the keyboard and screen readers use it.
 * Spread it on the element, next to its own onClick. It stops the key there, so the
 * app's shortcuts (Enter = mark correct) don't run too.
 */
const pressable = (action) => ({
    role: 'button',
    tabIndex: 0,
    onKeyDown: (e) => {
        if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        e.stopPropagation();
        action();
    }
});

/**
 * CollapsibleSection - A section that can be expanded/collapsed
 */
const CollapsibleSection = ({ 
    title, 
    icon = null,
    isCollapsed, 
    onToggle, 
    children,
    className = '',
    headerClassName = '',
    contentClassName = '',
    badge = null,
    actions = null
}) => {
    return (
        <div className={`border border-gray-200 rounded-lg overflow-hidden ${className}`}>
            <div className={`w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between transition-colors ${headerClassName}`}>
                {/* Clickable area for collapse/expand */}
                <div 
                    className="flex items-center gap-2 flex-1 cursor-pointer"
                    onClick={onToggle}
                    {...pressable(onToggle)}
                    aria-expanded={!isCollapsed}
                >
                    {icon && <span className="text-lg">{icon}</span>}
                    <span className="font-semibold text-gray-700">{title}</span>
                    {badge && (
                        <span className="px-2 py-0.5 bg-ancient-purple text-white text-xs rounded-full">
                            {badge}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {/* Actions area - separate from toggle */}
                    {actions && (
                        <div onClick={e => e.stopPropagation()}>
                            {actions}
                        </div>
                    )}
                    {/* Collapse indicator */}
                    <div onClick={onToggle} className="cursor-pointer p-1" aria-hidden="true">
                        <svg 
                            className={`w-5 h-5 text-gray-500 transition-transform ${isCollapsed ? '' : 'rotate-180'}`}
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>
            </div>
            
            {!isCollapsed && (
                <div className={`p-4 ${contentClassName}`}>
                    {children}
                </div>
            )}
        </div>
    );
};

/**
 * Button - Styled button component
 */
const Button = ({ 
    children, 
    onClick, 
    variant = 'primary', 
    size = 'md',
    disabled = false,
    className = '',
    icon = null,
    ...props
}) => {
    const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2';
    
    const variantClasses = {
        primary: 'bg-ancient-purple text-white hover:bg-[#4a3d5a] focus:ring-ancient-purple disabled:bg-gray-300',
        secondary: 'bg-gray-200 text-gray-700 hover:bg-gray-300 focus:ring-gray-500 disabled:bg-gray-100',
        success: 'bg-patina text-white hover:bg-[#5a7d6e] focus:ring-patina disabled:bg-gray-300',
        danger: 'bg-rust text-white hover:bg-[#8a574a] focus:ring-rust disabled:bg-gray-300',
        outline: 'border-2 border-ancient-purple text-ancient-purple hover:bg-ancient-purple hover:text-white focus:ring-ancient-purple disabled:border-gray-300 disabled:text-gray-300',
        ghost: 'text-gray-600 hover:bg-gray-100 focus:ring-gray-500 disabled:text-gray-300'
    };
    
    const sizeClasses = {
        sm: 'px-3 py-1.5 text-sm gap-1.5',
        md: 'px-4 py-2 text-base gap-2',
        lg: 'px-6 py-3 text-lg gap-2.5'
    };
    
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
            {...props}
        >
            {icon && <span>{icon}</span>}
            {children}
        </button>
    );
};

// Make components globally available
window.CollapsibleSection = CollapsibleSection;
window.Button = Button;
