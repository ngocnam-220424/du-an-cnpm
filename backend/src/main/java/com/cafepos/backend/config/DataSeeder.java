package com.cafepos.backend.config;

import com.cafepos.backend.entity.CafeTable;
import com.cafepos.backend.entity.MenuCategory;
import com.cafepos.backend.entity.MenuItem;
import com.cafepos.backend.entity.MenuItemStatus;
import com.cafepos.backend.entity.Role;
import com.cafepos.backend.entity.TableStatus;
import com.cafepos.backend.entity.User;
import com.cafepos.backend.repository.CafeTableRepository;
import com.cafepos.backend.repository.MenuItemRepository;
import com.cafepos.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.IntStream;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CafeTableRepository cafeTableRepository;
    private final MenuItemRepository menuItemRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, CafeTableRepository cafeTableRepository,
                      MenuItemRepository menuItemRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.cafeTableRepository = cafeTableRepository;
        this.menuItemRepository = menuItemRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUser();
        seedTables();
        seedMenu();
    }

    private void seedUser() {
        if (userRepository.findByEmail("admin@cafepos.vn").isPresent()) {
            return;
        }

        User admin = new User();
        admin.setName("Quản lý ca sáng");
        admin.setEmail("admin@cafepos.vn");
        admin.setPassword(passwordEncoder.encode("Cafe@123"));
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);
    }

    private void seedTables() {
        if (cafeTableRepository.count() > 0) {
            return;
        }

        List<CafeTable> tables = IntStream.rangeClosed(1, 20)
            .mapToObj(index -> {
                CafeTable table = new CafeTable();
                table.setName(String.format("T-%02d", index));
                table.setStatus(TableStatus.EMPTY);
                return table;
            })
            .toList();

        cafeTableRepository.saveAll(tables);
    }

    private void seedMenu() {
        if (menuItemRepository.count() > 0) {
            return;
        }

        List<MenuItem> items = List.of(
            buildItem("Americano", "45000", MenuCategory.COFFEE,
                "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80"),
            buildItem("Cappuccino", "55000", MenuCategory.COFFEE,
                "https://images.unsplash.com/photo-1497636577773-f1231844b336?auto=format&fit=crop&w=800&q=80"),
            buildItem("Latte Caramel", "59000", MenuCategory.COFFEE,
                "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=800&q=80"),
            buildItem("Trà đào cam sả", "49000", MenuCategory.TEA,
                "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80"),
            buildItem("Trà vải hoa hồng", "52000", MenuCategory.TEA,
                "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80"),
            buildItem("Matcha yuzu", "58000", MenuCategory.TEA,
                "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80"),
            buildItem("Croissant bơ", "35000", MenuCategory.CAKE,
                "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80"),
            buildItem("Tiramisu", "65000", MenuCategory.CAKE,
                "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80"),
            buildItem("Cheesecake việt quất", "68000", MenuCategory.CAKE,
                "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80")
        );

        menuItemRepository.saveAll(items);
    }

    private MenuItem buildItem(String name, String price, MenuCategory category, String image) {
        MenuItem item = new MenuItem();
        item.setName(name);
        item.setPrice(new BigDecimal(price));
        item.setImage(image);
        item.setCategory(category);
        item.setStatus(MenuItemStatus.AVAILABLE);
        return item;
    }
}
