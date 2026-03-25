import React, { useState } from 'react';

/**
 * Tabs Component
 * Tab navigation for organizing related content
 *
 * @component
 * @example
 * <Tabs activeTab="upcoming">
 *   <Tabs.Tab label="Upcoming" id="upcoming">
 *     <p>Upcoming appointments</p>
 *   </Tabs.Tab>
 *   <Tabs.Tab label="Past" id="past">
 *     <p>Past appointments</p>
 *   </Tabs.Tab>
 * </Tabs>
 *
 * @param {Object} props
 * @param {String} props.activeTab - ID of active tab
 * @param {Function} props.onChange - Tab change handler
 * @param {React.ReactNode} props.children - Tab components
 * @param {String} props.className - Additional CSS classes
 * @param {String} props.variant - 'default', 'pills', 'underline'
 */
function Tabs({
    activeTab,
    onChange,
    children,
    className = '',
    variant = 'default',
}) {
    const [active, setActive] = useState(activeTab);

    const tabArray = React.Children.toArray(children);
    const activeTabContent = tabArray.find(tab => tab.props.id === (activeTab || active));

    const handleTabChange = (tabId) => {
        setActive(tabId);
        onChange?.(tabId);
    };

    const tabsClasses = [
        'care-tabs',
        `care-tabs--${variant}`,
        className
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={tabsClasses}>
            <div className="care-tabs__nav" role="tablist">
                {tabArray.map((tab) => (
                    <button
                        key={tab.props.id}
                        className={`care-tabs__button ${(activeTab || active) === tab.props.id ? 'care-tabs__button--active' : ''}`}
                        onClick={() => handleTabChange(tab.props.id)}
                        role="tab"
                        aria-selected={(activeTab || active) === tab.props.id}
                        aria-controls={tab.props.id}
                        id={`tab-${tab.props.id}`}
                    >
                        {tab.props.label}
                    </button>
                ))}
            </div>

            <div className="care-tabs__content" role="tabpanel">
                {activeTabContent}
            </div>
        </div>
    );
}

function Tab({ children, label, id }) {
    return <div id={id}>{children}</div>;
}

Tabs.Tab = Tab;

export default Tabs;
