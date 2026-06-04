package com.cafepos.backend.util;

import com.cafepos.backend.entity.MenuCategory;
import com.cafepos.backend.entity.MenuItemStatus;
import com.cafepos.backend.entity.OrderStatus;
import com.cafepos.backend.entity.PaymentMethod;
import com.cafepos.backend.entity.TableStatus;

public final class LabelUtils {

    private LabelUtils() {
    }

    public static String tableStatus(TableStatus status) {
        return switch (status) {
            case EMPTY -> "Trống";
            case SERVING -> "Đang phục vụ";
            case CONFIRMED -> "Đã xác nhận";
            case PAYMENT_REQUESTED -> "Yêu cầu thanh toán";
        };
    }

    public static String orderStatus(OrderStatus status) {
        return switch (status) {
            case SERVING -> "Đang phục vụ";
            case CONFIRMED -> "Đã xác nhận";
            case PAYMENT_REQUESTED -> "Yêu cầu thanh toán";
            case PAID -> "Đã thanh toán";
        };
    }

    public static String category(MenuCategory category) {
        return switch (category) {
            case COFFEE -> "Cà phê";
            case TEA -> "Trà";
            case CAKE -> "Bánh ngọt";
        };
    }

    public static String menuStatus(MenuItemStatus status) {
        return switch (status) {
            case AVAILABLE -> "Còn món";
            case OUT_OF_STOCK -> "Hết món";
            case DELETED -> "Đã xóa";
        };
    }

    public static String paymentMethod(PaymentMethod method) {
        return switch (method) {
            case CASH -> "Tiền mặt";
            case CARD -> "Thẻ";
            case QR -> "QR";
        };
    }
}
