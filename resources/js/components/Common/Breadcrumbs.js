import React from 'react';
import { Link } from 'react-router-dom';

function Breadcrumbs({ items = [], className = '' }) {
    if (!items.length) {
        return null;
    }

    return (
        <nav className={`care-breadcrumbs ${className}`.trim()} aria-label="Breadcrumb">
            <ol className="care-breadcrumbs__list">
                {items.map((item, index) => {
                    const isLast = index === items.length - 1;

                    return (
                        <li key={`${item.label}-${index}`} className="care-breadcrumbs__item">
                            {item.to && !isLast ? (
                                <Link to={item.to} className="care-breadcrumbs__link">{item.label}</Link>
                            ) : (
                                <span className="care-breadcrumbs__current" aria-current={isLast ? 'page' : undefined}>
                                    {item.label}
                                </span>
                            )}
                            {!isLast && <span className="care-breadcrumbs__separator">/</span>}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

export default Breadcrumbs;
