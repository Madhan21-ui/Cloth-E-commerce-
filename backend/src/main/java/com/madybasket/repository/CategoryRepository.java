
package com.madybasket.repository;

import com.madybasket.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    Optional<Category> findBySlug(String slug);

    boolean existsByNameIgnoreCase(String name);

    boolean existsBySlug(String slug);

    boolean existsByNameIgnoreCaseAndDepartmentIgnoreCase(
            String name, String department);

    boolean existsBySlugIgnoreCaseAndDepartmentIgnoreCase(
            String slug, String department);

    List<Category> findByActiveTrue();

    List<Category> findByActiveTrueAndDepartmentIgnoreCaseOrderByMenuGroupAscNameAsc(
            String department);
}
