package com.madybasket.service;

import com.madybasket.entity.CartItem;
import com.madybasket.entity.Product;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/**
 * Shared server-side pricing rules for the admin-configured Mix & Match offer.
 */
public final class MixMatchPricing {

    private static final BigDecimal BUNDLE_PRICE = new BigDecimal("999.00");
    private static final int ITEMS_PER_BUNDLE = 3;

    private MixMatchPricing() {
    }

    public static boolean hasEligibleBundle(List<CartItem> cartItems) {
        int shirtCount = 0;
        int pantCount = 0;

        for (CartItem item : cartItems) {
            Product product = item.getProduct();
            if (!Boolean.TRUE.equals(product.getMixMatchEligible())
                    || product.getMixMatchGroup() == null) {
                continue;
            }

            String group = product.getMixMatchGroup().trim().toUpperCase(Locale.ROOT);
            if ("SHIRT".equals(group)) {
                shirtCount += item.getQuantity();
            } else if ("PANT".equals(group)) {
                pantCount += item.getQuantity();
            }
        }

        return shirtCount >= ITEMS_PER_BUNDLE || pantCount >= ITEMS_PER_BUNDLE;
    }

    public static BigDecimal calculateDiscount(List<CartItem> cartItems) {
        List<BigDecimal> shirtPrices = new ArrayList<>();
        List<BigDecimal> pantPrices = new ArrayList<>();

        for (CartItem item : cartItems) {
            Product product = item.getProduct();
            if (!Boolean.TRUE.equals(product.getMixMatchEligible())
                    || product.getMixMatchGroup() == null
                    || product.getPrice() == null) {
                continue;
            }

            String group = product.getMixMatchGroup().trim().toUpperCase(Locale.ROOT);
            List<BigDecimal> target = "SHIRT".equals(group) ? shirtPrices
                    : "PANT".equals(group) ? pantPrices : null;

            if (target != null) {
                for (int i = 0; i < item.getQuantity(); i++) {
                    target.add(product.getPrice());
                }
            }
        }

        BigDecimal discount = calculateGroupDiscount(shirtPrices)
                .add(calculateGroupDiscount(pantPrices));

        return discount.setScale(2, RoundingMode.HALF_UP);
    }

    private static BigDecimal calculateGroupDiscount(List<BigDecimal> unitPrices) {
        unitPrices.sort(Comparator.reverseOrder());
        int bundleCount = unitPrices.size() / ITEMS_PER_BUNDLE;
        BigDecimal discount = BigDecimal.ZERO;

        // Apply each bundle to the three highest-priced eligible units.
        for (int bundle = 0; bundle < bundleCount; bundle++) {
            int start = bundle * ITEMS_PER_BUNDLE;
            BigDecimal originalBundleTotal = unitPrices.get(start)
                    .add(unitPrices.get(start + 1))
                    .add(unitPrices.get(start + 2));

            // Never make a bundle more expensive than its original prices.
            BigDecimal bundleDiscount = originalBundleTotal.subtract(BUNDLE_PRICE);
            if (bundleDiscount.compareTo(BigDecimal.ZERO) > 0) {
                discount = discount.add(bundleDiscount);
            }
        }

        return discount;
    }
}
