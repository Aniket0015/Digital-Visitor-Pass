package com.vistor.backend.config;

import com.vistor.backend.model.CampusBuilding;
import com.vistor.backend.repository.CampusBuildingRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds default college campus buildings when the table is empty so visitors
 * can select real destinations and view them on the live map.
 */
@Component
public class CampusDataInitializer implements CommandLineRunner {

    private final CampusBuildingRepository buildingRepository;

    public CampusDataInitializer(CampusBuildingRepository buildingRepository) {
        this.buildingRepository = buildingRepository;
    }

    @Override
    public void run(String... args) {
        if (buildingRepository.count() > 0) {
            return;
        }

        List<CampusBuilding> defaults = List.of(
                createBuilding("Main Security Gate", "Gate", "Primary campus entry and visitor check-in point", 30.5149, 76.6579),
                createBuilding("Administrative Block", "Administration", "Admissions, Registrar, and Principal offices", 30.5159, 76.6589),
                createBuilding("Turing Block (CSE)", "Academic", "Computer Science & Engineering classrooms and labs", 30.5167, 76.6596),
                createBuilding("Central Library", "Library", "Main academic library and reading halls", 30.5162, 76.6606),
                createBuilding("Campus Auditorium", "Auditorium", "Seminars, workshops, and college events", 30.5155, 76.6601),
                createBuilding("Cafeteria & Student Center", "Facility", "Dining area and visitor waiting lounge", 30.5172, 76.6583)
        );

        buildingRepository.saveAll(defaults);
    }

    private CampusBuilding createBuilding(String name, String category, String description, double lat, double lng) {
        CampusBuilding building = new CampusBuilding();
        building.setName(name);
        building.setCategory(category);
        building.setDescription(description);
        building.setLatitude(lat);
        building.setLongitude(lng);
        building.setActive(true);
        return building;
    }
}
