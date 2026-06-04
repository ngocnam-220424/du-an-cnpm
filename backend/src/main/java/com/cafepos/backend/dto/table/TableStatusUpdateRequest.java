package com.cafepos.backend.dto.table;

import com.cafepos.backend.entity.TableStatus;
import jakarta.validation.constraints.NotNull;

public class TableStatusUpdateRequest {

    @NotNull(message = "Trang thai ban khong hop le")
    private TableStatus status;

    public TableStatus getStatus() {
        return status;
    }

    public void setStatus(TableStatus status) {
        this.status = status;
    }
}
