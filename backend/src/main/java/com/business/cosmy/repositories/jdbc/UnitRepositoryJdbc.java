
package com.business.cosmy.repositories.jdbc;

import com.business.cosmy.entity.Unit;

public interface UnitRepositoryJdbc {
    public Unit findOneUnitByNameSign(String currency, String currencyCode);
}