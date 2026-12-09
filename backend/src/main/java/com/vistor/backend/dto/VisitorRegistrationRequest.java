<<<<<<< HEAD
=======

>>>>>>> deepti
package com.vistor.backend.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import java.time.LocalDate;

public record VisitorRegistrationRequest(
        String name,
        String email,
        String phone,
        String purpose,
        String person,

        @JsonAlias("date")
        LocalDate visitDate
<<<<<<< HEAD
) {}
=======
) {}
>>>>>>> deepti
