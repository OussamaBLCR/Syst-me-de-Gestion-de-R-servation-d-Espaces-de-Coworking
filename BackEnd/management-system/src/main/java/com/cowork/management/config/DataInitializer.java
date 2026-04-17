package com.cowork.management.config;

import com.cowork.management.model.entity.Site;
import com.cowork.management.model.entity.Space;
import com.cowork.management.repository.SiteRepository;
import com.cowork.management.repository.SpaceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Arrays;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(SiteRepository siteRepository, SpaceRepository spaceRepository) {
        return args -> {
            // 1. Check if data already exists to prevent duplicates
            if (spaceRepository.count() > 0) {
                System.out.println("⚠️ Database already contains spaces. Skipping initialization.");
                return;
            }

            // 2. Create a Site
            Site techHub = new Site();
            techHub.setNom("Tech Hub Downtown");
            techHub.setAdresse("123 Innovation Way");
            techHub.setVille("Casablanca");
            techHub.setCodePostal("20000");
            techHub.setTelephone("0522-123456");
            siteRepository.save(techHub);

            // 3. Create the "Elite Gaming Suite" Space
            Space gamingSuite = new Space();
            gamingSuite.setName("Elite Gaming Suite");
            gamingSuite.setType("GAMING_SUITE"); 
            gamingSuite.setCapacity(10);
            gamingSuite.setPricePerHour(15.0); 
            gamingSuite.setSite(techHub);
            gamingSuite.setDescription("High-performance setup with RTX 50-series GPUs and 240Hz monitors.");
            
            
            gamingSuite.setPhotos(Arrays.asList("https://images.unsplash.com/photo-1542751371-adc38448a05e"));
            
            gamingSuite.setEquipments(Arrays.asList("Fiber Internet", "RTX PCs", "Ergonomic Chairs", "Coffee"));
            
            spaceRepository.save(gamingSuite);

            System.out.println("✅ Database initialized with Site and Gaming Space!");
        };
    }
}